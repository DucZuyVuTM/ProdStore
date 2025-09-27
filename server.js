const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');
const { v4: uuidv4 } = require('uuid');

// Load the protocol buffer
const PROTO_PATH = './products.proto';
const packageDefinition = protoLoader.loadSync(PROTO_PATH, {
  keepCase: true,
  longs: String,
  enums: String,
  defaults: true,
  oneofs: true,
});

const productsProto = grpc.loadPackageDefinition(packageDefinition).products;

// In-memory storage for products
let products = new Map();

// gRPC service implementations
const productService = {
  addProduct: (call, callback) => {
    try {
      const { name, quantity } = call.request;
      
      if (!name || quantity < 0) {
        return callback(null, {
          success: false,
          message: 'Invalid product data. Name is required and quantity must be non-negative.',
          product: null
        });
      }

      const product = {
        id: uuidv4(),
        name,
        quantity,
        purchased: false,
        created_at: Date.now(),
        updated_at: Date.now()
      };

      products.set(product.id, product);

      callback(null, {
        success: true,
        message: 'Product added successfully',
        product
      });
    } catch (error) {
      callback(null, {
        success: false,
        message: `Error adding product: ${error.message}`,
        product: null
      });
    }
  },

  updateProduct: (call, callback) => {
    try {
      const { id, name, quantity } = call.request;
      
      if (!products.has(id)) {
        return callback(null, {
          success: false,
          message: 'Product not found',
          product: null
        });
      }

      if (!name || quantity < 0) {
        return callback(null, {
          success: false,
          message: 'Invalid product data. Name is required and quantity must be non-negative.',
          product: null
        });
      }

      const product = products.get(id);
      product.name = name;
      product.quantity = quantity;
      product.updated_at = Date.now();
      
      products.set(id, product);

      callback(null, {
        success: true,
        message: 'Product updated successfully',
        product
      });
    } catch (error) {
      callback(null, {
        success: false,
        message: `Error updating product: ${error.message}`,
        product: null
      });
    }
  },

  deleteProduct: (call, callback) => {
    try {
      const { id } = call.request;
      
      if (!products.has(id)) {
        return callback(null, {
          success: false,
          message: 'Product not found'
        });
      }

      products.delete(id);

      callback(null, {
        success: true,
        message: 'Product deleted successfully'
      });
    } catch (error) {
      callback(null, {
        success: false,
        message: `Error deleting product: ${error.message}`
      });
    }
  },

  getAllProducts: (call, callback) => {
    try {
      const productList = Array.from(products.values());
      
      callback(null, {
        success: true,
        message: 'Products retrieved successfully',
        products: productList
      });
    } catch (error) {
      callback(null, {
        success: false,
        message: `Error retrieving products: ${error.message}`,
        products: []
      });
    }
  },

  markAsPurchased: (call, callback) => {
    try {
      const { id, purchased } = call.request;
      
      if (!products.has(id)) {
        return callback(null, {
          success: false,
          message: 'Product not found',
          product: null
        });
      }

      const product = products.get(id);
      product.purchased = purchased;
      product.updated_at = Date.now();
      
      products.set(id, product);

      callback(null, {
        success: true,
        message: `Product marked as ${purchased ? 'purchased' : 'not purchased'}`,
        product
      });
    } catch (error) {
      callback(null, {
        success: false,
        message: `Error updating purchase status: ${error.message}`,
        product: null
      });
    }
  }
};

// Create and start the gRPC server
const server = new grpc.Server();
server.addService(productsProto.ProductService.service, productService);

const PORT = '50051';
server.bindAsync(`0.0.0.0:${PORT}`, grpc.ServerCredentials.createInsecure(), (err, port) => {
  if (err) {
    console.error('Failed to bind server:', err);
    return;
  }
  
  console.log(`gRPC Server running on port ${port}`);
  server.start();
  
  // Add some sample data
  const sampleProducts = [
    { name: 'Хлеб', quantity: 2 },
    { name: 'Молоко', quantity: 1 },
    { name: 'Яйца', quantity: 12 }
  ];

  sampleProducts.forEach(({ name, quantity }) => {
    const product = {
      id: uuidv4(),
      name,
      quantity,
      purchased: false,
      created_at: Date.now(),
      updated_at: Date.now()
    };
    products.set(product.id, product);
  });

  console.log('Sample products added to the store');
});