export function objectId() {
  const timestamp = Math.floor(Date.now() / 1000).toString(16);
  const machineId = Math.floor(Math.random() * 0xFFFFFF).toString(16).padStart(6, '0');
  const processId = Math.floor(Math.random() * 0xFFFF).toString(16).padStart(4, '0');
  const counter = Math.floor(Math.random() * 0xFFFFFF).toString(16).padStart(6, '0');
  return timestamp + machineId + processId + counter;
}

export default class Morel_Save {
  constructor(database, config) {
    this.database = database;
    this.base = indexedDB.open(this.database, 4);
    this.conf = config;
    this.base.onupgradeneeded = async (event) => {
      let db = event.target.result;
      this.config(db, config);
    };
  }

  config(db, config) {
    config.forEach((co) => {
      if (!db.objectStoreNames.contains(co.nom)) {
        let object = db.createObjectStore(co.nom, { keyPath: "id", autoIncrement: co.autoIncrement || false });
        if (co.index != undefined) {
          if (!Array.isArray(co.index)) object.createIndex(co.index, co.index, { unique: co.unique || false });
          else {
            co.index.forEach((e) => object.createIndex(e.nom, e.nom, { unique: e.unique || false }));
          }
        }
      }
    });
  }

  db() {
    return new Promise((success) => {
      if (typeof this.bas == "undefined") {
        let db = this.base;
        db.onsuccess = (event) => {
          this.bas = event.target.result;
          success(this.bas);
        };
      } else success(this.bas);
    });
  }

  // 🔥 Création dynamique d'une table (réutilise this.config)
  async createTableIfNotExists(nom, options = { keyPath: "id", autoIncrement: false, index: [] }) {
    const db = await this.db();

    if (db.objectStoreNames.contains(nom)) {
      console.log(`✅ Table "${nom}" déjà existante.`);
      db.close();
      return false;
    }

    const newVersion = db.version + 1;
    db.close();

    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.database, newVersion);

      request.onupgradeneeded = (event) => {
        const upgradedDb = event.target.result;
        // 🔹 On utilise directement la méthode config pour créer la table
        this.config(upgradedDb, [ { nom, ...options } ]);
        console.log(`🆕 Table "${nom}" créée via config() (v${newVersion}).`);
      };

      request.onsuccess = (e) => {
        this.bas = e.target.result;
        resolve(true);
      };

      request.onerror = (e) => reject(e.target.error);
    });
  }

  async addElement(element, table) {
    try {
      let db = (await this.db()).transaction([table], "readwrite");
      let tab = db.objectStore(table);
      if (!Array.isArray(element)) {
        element.id = element.id || objectId();
        tab.add(element);
      } else {
        element.forEach((e) => {
          e.id = e.id || objectId();
          tab.add(e);
        });
      }
      return element;
    } catch (error) {
      console.log(error);
      return false;
    }
  }

  getElement(el, table, champ) {
    return new Promise(async (success) => {
      try {
        let db = (await this.db()).transaction([table], "readonly");
        let tab = db.objectStore(table);
        let request;
        if (champ != undefined && champ != "id" && champ != "") {
          let index = tab.index(champ);
          request = index.getAll(el);
        } else {
          if (el != "") request = tab.get(el);
          else request = tab.getAll();
        }
        request.onsuccess = (e) => success(e.target.result);
        request.onerror = () => {
          console.log("erreur de la bd");
          success(false);
        };
      } catch (error) {
        success(false);
        console.log(error);
      }
    });
  }

  deleteElement(el, table, champ, con = true) {
    return new Promise(async (success) => {
      try {
        let db = (await this.db()).transaction([table], "readwrite");
        let tab = db.objectStore(table);
        if (champ != undefined && champ != "id" && champ != "") {
          if (tab.indexNames.contains(champ)) {
            let ta = await this.getElement(el, table, champ);
            let t = true;
            for (let i = 0; i < ta.length; i++) {
              let t = ta[i];
              t = await this.deleteElement(t.id, table, "id", false);
              if (t == false) break;
            }
            success(t);
          }
        } else {
          let request;
          if (el != "") {
            if (con) {
              for (let i = 0; i < this.conf.length; i++) {
                let e = this.conf[i];
                if (!Array.isArray(e.index)) {
                  await this.deleteElement(el, e.nom, e.index, false);
                } else {
                  for (let j = 0; j < e.index.length; j++) {
                    await this.deleteElement(el, e.nom, e.index[j].index, false);
                  }
                }
              }
            }
            request = tab.delete(el);
          } else {
            request = tab.clear();
          }
          request.onsuccess = () => success(true);
          request.onerror = () => {
            success(false);
            console.log("erreur de la bd");
          };
        }
      } catch (error) {
        success(false);
        console.log(error);
      }
    });
  }

  updateElement(update, el, table, champ) {
    return new Promise(async (success) => {
      try {
        if (champ != undefined && champ != "id" && champ != "") {
          let db = (await this.db()).transaction([table], "readwrite");
          let tab = db.objectStore(table);
          let t = true;
          if (tab.indexNames.contains(champ)) {
            let ta = await this.getElement(el, table, champ);
            for (let i = 0; i < ta.length; i++) {
              await this.updateElement(update, ta[i].id, table, "id");
              if (t == false) break;
            }
            success(t);
          }
        } else {
          let query = await this.getElement(el, table, "");
          if (el != "") {
            for (let a in update) query[a] = update[a];
            let db = (await this.db()).transaction([table], "readwrite");
            let tab = db.objectStore(table);
            let request = tab.put(query);
            request.onsuccess = () => success(query);
            request.onerror = (event) => {
              success(false);
              const error = event.target.error;
              console.error(error.name,error.message);
              console.log("erreur de la bd");
            };
          } else {
            let pro = [];
            for (let i = 0; i < query.length; i++) {
              pro.push(this.updateElement(update, query[i].id, table, champ));
            }
            Promise.all(pro).then(() => success(true));
          }
        }
      } catch (error) {
        success(false);
        console.log(error);
      }
    });
  }
}
