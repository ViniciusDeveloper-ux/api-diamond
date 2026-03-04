require('dotenv').config();
const express = require('express');
const cors = require('cors');
const axios = require('axios');

const app = express();
app.use(express.json());

const corsOptions = {
    origin: ['https://diamantesbl.com.br/'] 
};
app.use(cors(corsOptions));

app.post('/criar-pix', async (req, res) => {
    const { valor, idProduto, nomeCliente } = req.body;

    try {
        const respostaAlipago = await axios.post('https://api.alipago.io/v1/pix/create', {
            amount: valor,
            reference_id: idProduto,
            payer_name: nomeCliente
        }, {
            headers: {
                'Authorization': `Bearer ${process.env.ALIPAGO_API_KEY}`,
                'Content-Type': 'application/json'
            }
        });

        res.json({
            sucesso: true,
            qrCodeBase64: respostaAlipago.data.qr_code,
            copiaECola: respostaAlipago.data.copy_paste
        });

    } catch (erro) {
        console.error('Erro na integração Alipago:', erro.response?.data || erro.message);
        res.status(500).json({ sucesso: false, mensagem: 'Erro interno ao gerar PIX' });
    }
});

app.post('/webhook-alipago', (req, res) => {
    const dadosPagamento = req.body;
    
    if (dadosPagamento.status === 'PAID' || dadosPagamento.status === 'APPROVED') {
        console.log(`Pagamento confirmado! Pedido: ${dadosPagamento.reference_id}`);
        
    }

    res.status(200).send('Webhook recebido com sucesso');
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Servidor rodando liso na porta ${PORT}`);
});