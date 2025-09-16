const KEY = 'ip_local_users';

export function getLocalUsers() {
  return JSON.parse(localStorage.getItem(KEY) || '[]');
}
export function saveLocalUsers(list) {
  localStorage.setItem(KEY, JSON.stringify(list));
}
export function createLocalUser(user) {
  const list = getLocalUsers();
  const id = crypto.randomUUID();
  list.push({
    ...user,
    _localId: id,
    _source: 'local',
    createdAt: new Date().toISOString(),
  });
  saveLocalUsers(list);
  return id;
}
export function updateLocalUser(id, patch) {
  const list = getLocalUsers();
  const i = list.findIndex(u => u._localId === id);
  if (i !== -1) {
    list[i] = { ...list[i], ...patch };
    saveLocalUsers(list);
  }
}
export function deleteLocalUser(id) {
  const list = getLocalUsers().filter(u => u._localId !== id);
  saveLocalUsers(list);
}
