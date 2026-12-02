const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors());
app.use(express.json());

let products = [
  {
    id: 1,
    name: "mykonos",
    price: 12000000,
    stock: 50
  },
  {
    id: 2,
    name: "heavensent",
    price: 30000000,
    stock: 40
  },
  {
    id: 3,
    name: "DAVINCI",
    price: 7500000,
    stock: 10
  },
  {
    id: 4,
    name: "octarine",
    price: 1500000,
    stock: 20
  }
];

// Data pesanan sementara
let orders = [];

app.get('/products', (req, res) => {
    res.json(products);
});

//get product by id
app.get('/api/products/:id', (req, res) => {
    const product = products.find(
        (item) => item.id === Number(req.params.id)
    );
    if (!product){
        return res.status(404).json({
             message: "Product not found" 
        });
    }
    res.json(product);
});

//crete order
app.post("/api/orders", (req,res) => {
    const {customer, items} = req.body;
    if(!customer || !Array.isArray(items)||items.length === 0){
        return res.status(400).json({
            message: "data pesanan tidak lengkap"
        });
    }
    let total = 0;
    const orderitems =[]

    for (const item of items){
         const product = products.find(
            (product) => product.id === Number(item.productId)
         );
         const quantity = Number(item.quantity);

         if(!product || !Number.isInteger(quantity) || quantity <= 0){
            return res.status(400 ).json({
                message: "produk atau jumlah barang kosong"
            });
         }
         if (product.stock < quantity){
            return res.status(400).json({
                message: `stok ${product.name} tidak mencukupi`
            });
         }

         orderitems.push({
            productId: product.id,
            name:product.name,
            price:product.price,
            quantity: quantity,
            subtotal: product.price * quantity
         });
         total += product.price * quantity;
    }
    // hapus stok setelah barang dibeli
    for(const item of orderitems){
        const product = products.find(
            (product) => product.id === item.productId
        );
        product.stock -= item.quantity;
    }
    const newOrder ={
        id: orders.length + 1,
        customer,
        items: orderitems,
        total,
        date: new Date().toISOString()
    };

    orders.push(newOrder);

    res.status(201).json({
        message: "order berhasil dibuat",
        order: newOrder
    });
    
}); 

//menmpilkan  semua  order
app.get("/api/orders", (req,res)=>{
    res.json(orders);
});
app.listen(3000, () =>{
        console.log("server sedang berjalan di port http://localhost:3000");
});