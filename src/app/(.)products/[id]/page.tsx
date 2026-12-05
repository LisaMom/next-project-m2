import ProductDetailUseSWRComponent from "@/components/products/detail/ProductDetailUseSWRComponent";

import {
  Dialog,
  DialogContent,
} from "@/components/ui/dialog"


export default async function ModalProduct({
  params
}:{
   params: Promise<{id: number}>
}) {
  const {id} = await params;

  return (
  
     <Dialog
     open
     >
        <DialogContent className="sm:max-w-sm" >
          <ProductDetailUseSWRComponent proId={id}/>
        </DialogContent>
    </Dialog>
  )
}

// interface Product {
//   id: number;
//   title: string;
//   price: number;
//   thumbnail: string;
// }
// export default async function ProductsPage({id, title, price, thumbnail}: Product) {
//   const response = await fetch(
//     "https://dummyjson.com/products"
//   );
//   const data = await response.json();

//   return (
//     <div>
//       <h1>Product List</h1>
//       {data.map(({id, title, price, thumbnail}: Product ) => (
//         <div key={id}>
//         <div>{title}</div>
//         <div>{price}</div>
//         </div> 
//        ))};
//     </div>
//   );
// }