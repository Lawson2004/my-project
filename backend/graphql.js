const { gql } = require("apollo-server-express");
const Item = require("./models/items");

const typeDefs = gql `
  type Item {
    id: ID!
    name: String!
    price: Float!
  }

  type Query {
    items: [Item!]!
    item(id: ID!): Item
  }

  type Mutation {
    addItem(name: String!, price: Float!): Item
    deleteItem(id: ID!): Item
  }
`;

const resolvers = {
    Query: {
        items: async(_, __, { user }) => {
            if (!user) throw new Error("Unauthorized");
            return await Item.find();
        },
        item: async(_, { id }, { user }) => {
            if (!user) throw new Error("Unauthorized");
            return await Item.findById(id);
        },
    },
    Mutation: {
        addItem: async(_, { name, price }, { user }) => {
            if (!user) throw new Error("Unauthorized");
            const newItem = new Item({ name, price });
            return await newItem.save();
        },
        deleteItem: async(_, { id }, { user }) => {
            if (!user) throw new Error("Unauthorized");
            return await Item.findByIdAndDelete(id);
        },
    },
};

module.exports = { typeDefs, resolvers };