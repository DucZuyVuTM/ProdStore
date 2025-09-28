const PROTO_PATH = "./products.proto";

var grpc = require("@grpc/grpc-js");
var protoLoader = require("@grpc/proto-loader");

var packageDefinition = protoLoader.loadSync(PROTO_PATH, {
  keepCase: true,
  longs: String,
  enums: String,
  arrays: true
});

var phonebookProto = grpc.loadPackageDefinition(packageDefinition);

const { v4: uuidv4 } = require("uuid");

const server = new grpc.Server();
const products = [ 
  { 
    id: "a68b823c-7ca6-44bc-b721-fb4d5312cafc",
    name: "Egg",
    quantity: 10,
    purchased: false,
    created_at: "2025-09-21",
    updated_at: "2025-09-24"
  },
  {
    id: "34415c7c-f82d-4e44-88ca-ae2a1aaa92b7",
    name: "Chair",
    quantity: 2,
    purchased: true,
    created_at: "2025-09-24",
    updated_at: "2025-09-26"
  }
];

server.addService(phonebookProto.ProductService.service, {
  getAll: (_, callback) => {
    callback(null, { products });
  },
  
  get: (call, callback) => {
    let product = products.find(n => n.id == call.request.id);
    
    if (product) {
      callback(null, product);
    } else {
      callback({
        code: grpc.status.NOT_FOUND,
        details: "Not found"
      });
    }
  },

  insert: (call, callback) => {
    let product = call.request;
    
    product.id = uuidv4();
    products.push(product);
    callback(null, product);
  },
 
  update: (call, callback) => {
    let existingProduct = products.find(n => n.id == call.request.id);
  
    if (existingProduct) {
      existingProduct.name = call.request.name;
      existingProduct.quantity = call.request.quantity;
      existingProduct.purchased = call.request.purchased;
      existingProduct.created_at = call.request.created_at;
      existingProduct.updated_at = call.request.updated_at;
      callback(null, existingProduct);
    } else {
      callback({
        code: grpc.status.NOT_FOUND,
        details: "Not found"
      });
    }
  },

  remove: (call, callback) => {
    let existingProductIndex = products.findIndex(
      n => n.id == call.request.id
    );
    
    if (existingProductIndex != -1) {
      products.splice(existingProductIndex, 1);
      callback(null, {});
    } else {
      callback({
        code: grpc.status.NOT_FOUND,
        details: "Not Found"
      });
    }
  }
});
 
server.bindAsync(
  "127.0.0.1:50051",
  grpc.ServerCredentials.createInsecure(),
  (err, port) => {
    if (err) {
      console.error(`Failed to bind server: ${err}`);
      return;
    }
    console.log(`Server running at http://127.0.0.1:${port}`);
  }
);