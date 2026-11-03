const {ImageKit} = require("@imagekit/nodejs");
const imageKitClient = new ImageKit({
    privateKey: process.env.IMAGEKIT_KEY
});

async function uploadProductImage(file){
    const result = await imageKitClient.files.upload({
        file,
        fileName: "thumbnail" + Date.now(),
        folder: "icecream-shop/product"
    })
    return result;
}
module.exports = {uploadProductImage};