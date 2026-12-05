
"use client"

import { useEffect, useState } from "react";

interface Product {
    id: string;
    title: string;
}
export default function FetchDataClient() {
    const [product, setPro] = useState<Product[]>([]);

    useEffect(() => { 
         async function FetchData() {
            const res = await fetch("http://dummyjson.com");
            const data = await res.json();
            setPro(data.products)
        }
        FetchData();
    })

    return (
        <>
            <div>
                { 
                  product.map(({id, title} : Product) => (
                         <div key={id}>
                            <p>{id}</p>
                            <h1>{title}</h1>
                         </div>

            ))}
        
            </div>
        </>
    )
}