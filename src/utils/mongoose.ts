import { connect, connection, disconnect } from "mongoose";

const db_server: string = process.env.DB_SERVER as string;
const url_server: string = process.env.URL_SERVER as string;

const conn: { isConnected: boolean } = {
  isConnected: false,
};

export async function connectDB(): Promise<void> {
  if (conn.isConnected) return;
  const db: typeof import("mongoose") = await connect(`mongodb:${url_server}/${db_server}`);
  try {
    conn.isConnected = db.connections[0].readyState === 1;
  } catch (error: any) {
    console.error("Error al conectar a la base de datos:", error);
  }
}

export async function closeDB(): Promise<void> {
  if (!conn.isConnected) return;
  await disconnect();
  conn.isConnected = false;
}

connection.on("connected", () => {
  console.log("Conexion exitosa");
});

connection.on("error", (err: Error) => {
  console.log("Conexion erronea: ", err);
});

export default connectDB;

