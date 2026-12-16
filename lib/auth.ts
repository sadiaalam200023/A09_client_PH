import { betterAuth } from "better-auth";
import { MongoClient } from "mongodb";
import { admin } from "better-auth/plugins";

import { mongodbAdapter } from "@better-auth/mongo-adapter";
const client = new MongoClient(process.env.MONGODB_URI as string);
export const db = client.db("FixMate");
export const auth = betterAuth({
  database: mongodbAdapter(db, { client }),

  emailAndPassword: {
    enabled: true,
  },

  user: {
    modelName: "users",
    additionalFields: {
      accountType: {
        type: "string",
        required: true,
        defaultValue: "customer",
        input: true,
      },
    },
  },

  plugins: [admin()],
});