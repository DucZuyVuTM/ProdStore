const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');

// Load the protocol buffer
const PROTO_PATH = '../products.proto';
const packageDefinition = protoLoader.loadSync(PROTO_PATH, {
  keepCase: true,
  longs: String,
  enums: String,
  defaults: true,
  oneofs: true,
});

const productsProto = grpc.loadPackageDefinition(packageDefinition).products;

// Create gRPC client
const client = new productsProto.ProductService('localhost:50051', grpc.credentials.createInsecure());

// gRPC Client wrapper functions
class ProductClient {
  static addProduct(name, quantity) {
    return new Promise((resolve, reject) => {
      client.addProduct({ name, quantity }, (error, response) => {
        if (error) {
          reject(error);
        } else {
          resolve(response);
        }
      });
    });
  }

  static updateProduct(id, name, quantity) {
    return new Promise((resolve, reject) => {
      client.updateProduct({ id, name, quantity }, (error, response) => {
        if (error) {
          reject(error);
        } else {
          resolve(response);
        }
      });
    });
  }

  static deleteProduct(id) {
    return new Promise((resolve, reject) => {
      client.deleteProduct({ id }, (error, response) => {
        if (error) {
          reject(error);
        } else {
          resolve(response);
        }
      });
    });
  }

  static getAllProducts() {
    return new Promise((resolve, reject) => {
      client.getAllProducts({}, (error, response) => {
        if (error) {
          reject(error);
        } else {
          resolve(response);
        }
      });
    });
  }

  static markAsPurchased(id, purchased) {
    return new Promise((resolve, reject) => {
      client.markAsPurchased({ id, purchased }, (error, response) => {
        if (error) {
          reject(error);
        } else {
          resolve(response);
        }
      });
    });
  }
}

module.exports = ProductClient;