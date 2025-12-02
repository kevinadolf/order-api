// Autor: Candidato Kevin Carvalho

const express = require('express');
const mongoose = require('mongoose');

const app = express();
const port = process.env.PORT || 3000;
const mongoUri = process.env.MONGO_URI;

const orderItemSchema = new mongoose.Schema(
  {
    productId: { type: Number, required: true },
    quantity: { type: Number, required: true },
    price: { type: Number, required: true },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    orderId: { type: String, required: true, unique: true },
    value: { type: Number, required: true },
    creationDate: { type: Date, required: true },
    items: { type: [orderItemSchema], default: [] },
  },
  { timestamps: true }
);

const Order = mongoose.model('Order', orderSchema);

app.use(express.json());

// Mapper para normalizar o payload em português e validar o básico.
const mapOrderPayload = (payload) => {
  if (!payload) {
    const error = new Error('Payload vazio');
    error.status = 400;
    throw error;
  }

  const {
    numeroPedido,
    valorTotal,
    dataCriacao,
    items = [],
  } = payload;

  if (!numeroPedido || valorTotal === undefined || !dataCriacao) {
    const error = new Error('Campos obrigatórios faltando');
    error.status = 400;
    throw error;
  }

  if (!Array.isArray(items)) {
    const error = new Error('Items deve ser um array');
    error.status = 400;
    throw error;
  }

  const creationDate = new Date(dataCriacao);
  if (Number.isNaN(creationDate.getTime())) {
    const error = new Error('Data de criação inválida');
    error.status = 400;
    throw error;
  }

  const orderValue = Number(valorTotal);
  if (Number.isNaN(orderValue)) {
    const error = new Error('Valor total inválido');
    error.status = 400;
    throw error;
  }

  const mappedItems = items.map((item) => {
    const productId = Number(item.idItem);
    const quantity = Number(item.quantidadeItem);
    const price = Number(item.valorItem);

    if ([productId, quantity, price].some(Number.isNaN)) {
      const error = new Error('Valores de item inválidos');
      error.status = 400;
      throw error;
    }

    return { productId, quantity, price };
  });

  return {
    orderId: numeroPedido,
    value: orderValue,
    creationDate,
    items: mappedItems,
  };
};

app.post('/order', async (req, res) => {
  try {
    const orderData = mapOrderPayload(req.body);

    const existingOrder = await Order.findOne({ orderId: orderData.orderId });
    if (existingOrder) {
      return res.status(400).json({ message: 'Order já existe!' });
    }

    const newOrder = await Order.create(orderData);
    return res.status(201).json(newOrder);
  } catch (error) {
    const status = error.status || 500;
    return res.status(status).json({ message: error.message });
  }
});

app.get('/order/:orderId', async (req, res) => {
  try {
    const order = await Order.findOne({ orderId: req.params.orderId });
    if (!order) {
      return res.status(404).json({ message: 'Order não encontrada!' });
    }
    return res.status(200).json(order);
  } catch (error) {
    const status = error.status || 500;
    return res.status(status).json({ message: error.message });
  }
});

app.get('/order/list', async (_req, res) => {
  try {
    const orders = await Order.find();
    return res.status(200).json(orders);
  } catch (error) {
    const status = error.status || 500;
    return res.status(status).json({ message: error.message });
  }
});

app.put('/order/:orderId', async (req, res) => {
  try {
    const orderData = mapOrderPayload(req.body);
    orderData.orderId = req.params.orderId;

    const updatedOrder = await Order.findOneAndUpdate(
      { orderId: req.params.orderId },
      orderData,
      { new: true, runValidators: true }
    );

    if (!updatedOrder) {
      return res.status(404).json({ message: 'Order não encontrada!' });
    }

    return res.status(200).json(updatedOrder);
  } catch (error) {
    const status = error.status || 500;
    return res.status(status).json({ message: error.message });
  }
});

app.delete('/order/:orderId', async (req, res) => {
  try {
    const deleted = await Order.findOneAndDelete({ orderId: req.params.orderId });
    if (!deleted) {
      return res.status(404).json({ message: 'Order não encontrada' });
    }
    return res.status(200).json({ message: 'Order deletada' });
  } catch (error) {
    const status = error.status || 500;
    return res.status(status).json({ message: error.message });
  }
});

mongoose
  .connect(mongoUri)
  .then(() => {
    app.listen(port, () => {
      console.log(`API rodando na porta: ${port}`);
    });
  })
  .catch((error) => {
    console.error('Falha ao conectar no MongoDB', error);
    process.exit(1);
  });
