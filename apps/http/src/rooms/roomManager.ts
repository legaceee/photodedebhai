import { Room } from "./rooms";

export class RoomManager {
  rooms = new Map<string, Room>();

  createRoom(roomId: string) {
    const room = new Room(roomId);
    if (this.rooms.has(roomId)) {
      return;
    }
    this.rooms.set(roomId, room);

    return room;
  }

  getRoom(roomId: string) {
    return this.rooms.get(roomId);
  }
}
