const express = require("express");
const {createProxyMiddleware} = require("http-proxy-middleware");

const app = express();

const targets =[
    "http://localhost:3000",
    "http://localhost:3001",
    "http://localhost:3002"
]

let current = 0;

app.use((req,res,next)=>{
    const target = targets[current];
    current = (current + 1) % targets.length;

    createProxyMiddleware({
        target,
        changeOrigin: true,
    }) (req,res,next);
})

app.listen(4000,()=>{
    console.log("Load balancer running on port 4000");
});