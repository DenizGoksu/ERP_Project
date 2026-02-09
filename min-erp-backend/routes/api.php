<?php
use App\Http\Controllers\Api\ProductController;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController; 

// Diğer rotaların yanına ekle
Route::post('/login', [AuthController::class, 'login']);

Route::get('/products', [ProductController::class, 'index']);

Route::post('/products', [ProductController::class, 'store']);

Route::delete('/products/{id}', [ProductController::class, 'destroy']);

Route::post('/login', [AuthController::class, 'login']);

Route::post('/register-admin', [AuthController::class, 'registerAdmin']);

Route::get('/users', [AuthController::class, 'listUsers']);