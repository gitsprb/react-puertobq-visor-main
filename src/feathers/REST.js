import feathers from "@feathersjs/client";
import io from "socket.io-client";

const prod = "http://192.168.3.15:3000";
const dev = "http://puerto-api.e-me.co";
const url = window.location.host;
export const host =
  url === "localhost:3000" || url === "puerto-visor.e-me.co" ? dev : prod;
export const photoBase =
  url === "localhost:3000" || url === "puerto-visor.e-me.co"
    ? "http://puerto-api.e-me.co/files"
    : host;
export const socket = io(host);
const authOptions = { jwtStrategy: "jwt", storage: window.localStorage };

export default feathers()
  .configure(feathers.socketio(socket))
  .configure(feathers.authentication(authOptions));
