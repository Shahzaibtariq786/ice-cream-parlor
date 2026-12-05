import { useEffect, useState } from "react"
import { getProductById } from "../../../services/productService"
import { useParams } from "react-router-dom"
const AdminProductDetails = () => {
  const {id} = useParams();
  const [productData, setProductData] = useState(null);
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  useEffect(()=>{
    let isMounted = true;
    
    async function loadProduct(){
      setLoading(true);
    setError("");
    try{
      const res = await getProductById(id);
      console.log(res);
      if(!isMounted) return;
      setProductData(res)
    }catch(err){
      console.error(err)
    }finally{
      if(isMounted){
      setLoading(false);
      }
    }
    }
    loadProduct();
    return ()=>{
      isMounted = false;
    }
  }, [id])
  return (
    <div>AdminProductDetails Hello</div>
  )
}

export default AdminProductDetails