/* Browser storage wrapper. Demo only: never store passwords or real payment data here. */
const StorageService = {
  get(k, d = null) { try { const v = localStorage.getItem("trs_" + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem("trs_" + k, JSON.stringify(v)); } catch (e) {} },
  remove(k) { try { localStorage.removeItem("trs_" + k); } catch (e) {} },
  sget(k, d = null) { try { const v = sessionStorage.getItem("trs_" + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
  sset(k, v) { try { sessionStorage.setItem("trs_" + k, JSON.stringify(v)); } catch (e) {} },
  sremove(k) { try { sessionStorage.removeItem("trs_" + k); } catch (e) {} }
};
