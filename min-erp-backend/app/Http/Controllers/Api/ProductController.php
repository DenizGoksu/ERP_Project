<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Product;



class ProductController extends Controller
{
    public function index()
{
    //Veri tabanındaki ürünlerin hepsini getir
    $products = Product::all();

    //Json formatında 200 koduyla başarılı yanıt döndür
    return response()->json([
        'success' => true,
        'data' => $products
    ], 200);
}
    /**
     * Store a newly created resource in storage.
     */
   public function store(Request $request)
{
    $validated = $request->validate([
        'name'  => 'required|string',
        'sku'   => 'required|string|unique:products,sku', 
        'price' => 'required|numeric',
        'stock' => 'required|integer',
    ]);

    $product = \App\Models\Product::create($validated);

    return response()->json([
        'success' => true,
        'data' => $product
    ], 201);
}

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        //
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        //
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy($id)
    {
        // Burada ileride "Yönetici mi?" kontrolü yapacağız
        $product = Product::findOrFail($id);
        $product->delete();

        return response()->json(['message' => 'Ürün başarıyla silindi!']);
    }
}

