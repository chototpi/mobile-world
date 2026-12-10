"use client";

import {
  useState,
  useEffect
} from "react";

import {
  Search,
  X,
  Snowflake,
  Gift,
  Sparkles,
  Truck,
  ShieldCheck,
  Headphones,
  ArrowRight
} from "lucide-react";

import { Button }
from "@/components/ui/button";

import { Input }
from "@/components/ui/input";

import { Card }
from "@/components/ui/card";

import Link from "next/link";

import { BottomNavigation }
from "@/components/bottom-navigation";

import { LoginButton }
from "@/components/login-button";

import { usePiAuth }
from "@/contexts/pi-auth-context";

import type {
  Product
} from "@/lib/products";

const CATEGORIES = [
  "All",
  "Smartphones",
  "Tablets",
  "Laptops",
  "Desktops",
  "Accessories",
];

const MW_API = process.env.NEXT_PUBLIC_MW_API;

export default function HomePage(){

  const [products,
    setProducts] =
    useState<Product[]>([]);

  const [selectedCategory,
    setSelectedCategory] =
    useState("All");

  const [searchTerm,
    setSearchTerm] =
    useState("");

  const [cartCount,
    setCartCount] =
    useState(0);

  const [isSearchOpen,
    setIsSearchOpen] =
    useState(false);

  const [loading,
    setLoading] =
    useState(true);

  const { sdk,
    isAuthenticated } =
    usePiAuth();

// random helper
function shuffleArray<T>(
  array:T[]
){

  return [...array].sort(
    ()=>Math.random()-0.5
  );
}

// load products
useEffect(()=>{

  async function loadProducts(){

    try{

      // fetch latest products
      const response =
        await fetch(
          `${MW_API}/products`
        );

      const data =
        await response.json();

      if(!data.success){

        setLoading(false);

        return;
      }

      const latestProducts =
        data.products||[];

      // load cache
      const cachedProducts =
        JSON.parse(
          localStorage.getItem(
            "mw_shuffled_products"
          )||"[]"
        );

      // first app open
      if(cachedProducts.length===0){

        const shuffled =
          shuffleArray(
            latestProducts
          );

        localStorage.setItem(
          "mw_shuffled_products",
          JSON.stringify(
            shuffled
          )
        );

        setProducts(
          shuffled
        );

        return;
      }

      // ids
      const cachedIds =
        cachedProducts.map(
          (p:any)=>p.id
        );

      const latestIds =
        latestProducts.map(
          (p:any)=>p.id
        );

      // remove deleted products
      let finalProducts =
        cachedProducts.filter(
          (p:any)=>
            latestIds.includes(
              p.id
            )
        );

      // detect new products
      const newProducts =
        latestProducts.filter(
          (p:any)=>
            !cachedIds.includes(
              p.id
            )
        );

      // add new products
      if(newProducts.length>0){

        const shuffledNew =
          shuffleArray(
            newProducts
          );

        finalProducts = [

          ...shuffledNew,

          ...finalProducts
        ];
      }

      // sync updated product info
      finalProducts =
        finalProducts.map(
          (cached:any)=>{

            const latest =
              latestProducts.find(
                (p:any)=>
                  p.id===cached.id
              );

            return latest||cached;
          }
        );

      // update cache
      localStorage.setItem(
        "mw_shuffled_products",
        JSON.stringify(
          finalProducts
        )
      );

      setProducts(
        finalProducts
      );

    }catch(err){

      console.error(err);

    }finally{

      setLoading(false);
    }
  }

  loadProducts();

},[]);

// load cart count
useEffect(()=>{

  const cart =
    JSON.parse(
      localStorage.getItem(
        "cart"
      )||"[]"
    );

  setCartCount(
    cart.length
  );

},[]);

// filter products
const filteredProducts =
  products.filter(
    (product)=>{

      const matchesCategory =
        selectedCategory==="All" ||
        product.category===
        selectedCategory;

      const matchesSearch =
        product.name
          .toLowerCase()
          .includes(
            searchTerm.toLowerCase()
          );

      return(

        matchesCategory &&
        matchesSearch &&
        product.status==="active"
      );
    }
  );

// add cart
const addToCart = (
  e:React.MouseEvent,
  product:Product
)=>{

  e.preventDefault();

  e.stopPropagation();

  const cart =
    JSON.parse(
      localStorage.getItem(
        "cart"
      )||"[]"
    );

  const existingItem =
    cart.find(
      (item:any)=>
        item.productId===
        product.id
    );

  if(existingItem){

    existingItem.quantity += 1;

  }else{

    cart.push({

      ...product,

      quantity:1,

      cartId:
        product.id,
    });
  }

  localStorage.setItem(
    "cart",
    JSON.stringify(cart)
  );

  setCartCount(
    cart.length
  );

  alert(
    `${product.name} added to cart!`
  );
};

  return(
    <div className="flex min-h-screen flex-col bg-[#f7f8f6] pb-20">

      {/* Christmas season announcement */}
      <div className="relative overflow-hidden bg-[#102c25] px-4 py-2 text-center text-xs font-medium tracking-wide text-amber-100">
        <div className="pointer-events-none absolute -left-2 top-0 opacity-25">
          <Snowflake className="h-8 w-8" />
        </div>
        <div className="pointer-events-none absolute -right-2 -top-1 opacity-25">
          <Snowflake className="h-9 w-9" />
        </div>
        <span className="inline-flex items-center justify-center gap-2">
          <Sparkles className="h-3.5 w-3.5 text-amber-300" />
          Season of giving · Discover something special
          <Sparkles className="h-3.5 w-3.5 text-amber-300" />
        </span>
      </div>

      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/95 shadow-sm backdrop-blur">

        <div className="px-3 py-3">

          <div className="mb-2 flex items-center justify-between gap-1">

            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-700 to-emerald-950 text-amber-200 shadow-sm">
                <Gift className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-lg font-extrabold leading-tight tracking-tight text-slate-900">
                  Mobile <span className="text-emerald-700">World</span>
                </h1>
                <p className="text-[8px] font-semibold uppercase tracking-[0.18em] text-slate-400">
                  World of technology
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">

              <Button
                variant="ghost"
                size="icon"
                onClick={()=>
                  setIsSearchOpen(
                    !isSearchOpen
                  )
                }
                className="flex-shrink-0"
              >

                {
                  isSearchOpen
                  ?<X className="w-5 h-5"/>
                  :<Search className="w-5 h-5"/>
                }

              </Button>                   

              <LoginButton/>

            </div>

          </div>

          {/* Search */}
          {isSearchOpen&&(

            <div className="mb-1 flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-2 py-2">

              <Search className="w-4 h-4 text-gray-500 flex-shrink-0"/>

              <Input
                type="text"
                placeholder="Search products..."
                value={searchTerm}
                onChange={(e)=>
                  setSearchTerm(
                    e.target.value
                  )
                }
                className="border-0 bg-transparent shadow-none focus-visible:ring-0 placeholder:text-slate-300"
                autoFocus
              />

            </div>
          )}

        </div>

        {/* Categories */}
        <div className="overflow-x-auto px-3 pb-3">

          <div className="flex gap-2">

            {CATEGORIES.map(
              (category)=>(
                <Button
                  key={category}
                  variant={
                    selectedCategory===
                    category
                    ?"default"
                    :"outline"
                  }
                  size="sm"
                  onClick={()=>
                    setSelectedCategory(
                      category
                    )
                  }
                  className={`whitespace-nowrap rounded-full px-4 ${selectedCategory === category ? "bg-emerald-800 text-white hover:bg-emerald-900" : "border-slate-200 text-slate-600 hover:border-emerald-700 hover:text-emerald-800"}`}
                >

                  {category}

                </Button>
              )
            )}

          </div>

        </div>

      </header>

      {/* Seasonal hero and shopping benefits */}
      <main className="flex-1 px-2 pb-3 pt-3">
        <section className="relative mb-4 overflow-hidden rounded-[26px] bg-gradient-to-br from-[#12372d] via-[#174638] to-[#0d2923] px-4 py-4 text-white shadow-lg sm:px-8 sm:py-8">
          <div className="pointer-events-none absolute -right-8 -top-8 h-40 w-40 rounded-full border border-amber-100/15" />
          <div className="pointer-events-none absolute -right-1 -top-1 h-28 w-28 rounded-full border border-amber-100/10" />
          <div className="pointer-events-none absolute bottom-0 right-8 text-amber-100/10">
            <Gift className="h-36 w-36" strokeWidth={1} />
          </div>
          <div className="relative z-8 max-w-xl">
            <div className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-amber-200/30 bg-white/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-amber-200">
              <Snowflake className="h-3.5 w-3.5" />
              Christmas collection
            </div>
            <h2 className="max-w-md px-2 text-2xl font-black leading-[1.08] tracking-tight sm:text-4xl">
              Make this season <span className="text-amber-300">brighter.</span>
            </h2>
            <p className="mt-2 px-2 max-w-sm text-sm leading-relaxed text-emerald-50/85">
              Discover technology for the moments that matter. Find your next favorite device at Mobile World.
            </p>
            <a href="#products" className="mt-3 inline-flex items-center gap-2 rounded-full bg-amber-300 px-5 py-2.5 text-sm font-bold text-emerald-950 shadow-md transition hover:bg-amber-200">
              Explore products <ArrowRight className="h-4 w-4" />
            </a>
          </div>
          <div className="pointer-events-none absolute right-5 top-5 hidden text-amber-200/70 sm:block">
            <Snowflake className="h-7 w-7" />
          </div>
          <div className="pointer-events-none absolute bottom-5 right-28 hidden text-white/25 sm:block">
            <Snowflake className="h-5 w-5" />
          </div>
        </section>

        <section className="mb-5 grid grid-cols-3 gap-2">
          <div className="flex flex-col items-center gap-1 rounded-2xl border border-slate-100 bg-white px-2 py-3 text-center shadow-sm">
            <Truck className="h-5 w-5 text-emerald-700" />
            <span className="text-[10px] font-semibold leading-tight text-slate-600">Shopping made easy</span>
          </div>
          <div className="flex flex-col items-center gap-1 rounded-2xl border border-slate-100 bg-white px-2 py-3 text-center shadow-sm">
            <ShieldCheck className="h-5 w-5 text-emerald-700" />
            <span className="text-[10px] font-semibold leading-tight text-slate-600">Secure experience</span>
          </div>
          <div className="flex flex-col items-center gap-1 rounded-2xl border border-slate-100 bg-white px-2 py-3 text-center shadow-sm">
            <Headphones className="h-5 w-5 text-emerald-700" />
            <span className="text-[10px] font-semibold leading-tight text-slate-600">Here to help</span>
          </div>
        </section>

        <section id="products" className="scroll-mt-36">
          <div className="mb-3 flex items-end justify-between px-1">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-emerald-700">The collection</p>
              <h2 className="text-xl font-extrabold tracking-tight text-slate-900">Explore products</h2>
            </div>
            <span className="pb-0.5 text-xs font-medium text-slate-400">{filteredProducts.length} items</span>
          </div>

        {loading?(
          
          <div className="text-center py-12 text-gray-500">
            Loading products...
          </div>

        ):filteredProducts.length===0?(
          
          <div className="text-center py-12">
            <p className="text-gray-500">
              No products found
            </p>
          </div>

        ):(

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">

            {filteredProducts.map(
              (product)=>(
                <Link
                  key={product.id}
                  href={`/product/${product.id}`}
                >

                  <Card className="h-full cursor-pointer overflow-hidden rounded-2xl border-slate-100 bg-white p-0 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-lg flex flex-col">

                    <div className="relative aspect-[6/5] overflow-hidden bg-slate-50">

                      <img
                        src={product.image}
                        className="w-full h-full object-cover hover:scale-105 transition-transform"
                      />

                      {!product.inStock&&(

                        <div className="absolute inset-0 bg-black/50 flex items-center justify-center">

                          <span className="text-white font-bold text-sm">
                            Out of Stock
                          </span>

                        </div>
                      )}

                    </div>

                    <div className="p-2 flex-1 flex flex-col justify-between">

                      <div>

                        <p className="text-xs text-gray-500 mb-1">
                          {product.category}
                        </p>

                        <h3 className="font-semibold text-sm line-clamp-2">
                          {product.name}
                        </h3>

                      </div>

                      <div className="mt-2">

                        <p className="font-extrabold text-emerald-800">
                          Π {Number(product.price).toFixed(4)}
                        </p>
                      
                      </div>

                    </div>

                  </Card>

                </Link>
              )
            )}

          </div>
        )}
        </section>
      </main>
      <BottomNavigation/>

    </div>
  );
}
