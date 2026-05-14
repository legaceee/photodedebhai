interface User {
  id: string;
  socketId: string;
  username: string;
}
export class Room {
  id: string;
  users: Map<String, User>;
  uploads: string[];

  constructor(id: string) {
    this.id = id;
    this.users = new Map();
    this.uploads = [];
  }
  join(user: User) {
    this.users.set(user.id, user);
  }
  leave(userId: string) {
    this.users.delete(userId);
  }

  addUpload(file: string) {
    this.uploads.push(file);
  }

  isEmpty() {
    return this.users.size === 0;
  }
}
