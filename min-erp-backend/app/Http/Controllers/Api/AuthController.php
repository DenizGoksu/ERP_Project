<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use App\Models\User;

class AuthController extends Controller
{
    /**
     * 1. Giriş İşlemi (Login)
     */
    public function login(Request $request)
    {
        $credentials = $request->validate([
            'email' => 'required|email',
            'password' => 'required',
        ]);

        if (Auth::attempt($credentials)) {
            $user = Auth::user();
            
            return response()->json([
                'success' => true,
                'user' => [
                    'name' => $user->name,
                    'email' => $user->email,
                    'role' => $user->role, 
                ]
            ]);
        }

        return response()->json([
            'success' => false,
            'message' => 'Email veya şifre hatalı!'
        ], 401);
    }

    /**
     * 2. Yeni Kullanıcı Kaydı (Sadece Super-Admin çağırır)
     */
    public function registerAdmin(Request $request)
    {
        $validated = $request->validate([
            'name'     => 'required|string|max:255',
            'email'    => 'required|string|email|max:255|unique:users',
            'password' => 'required|string|min:6',
            'role'     => 'required|string' // super-admin, admin, user
        ]);

        $user = User::create([
            'name'     => $validated['name'],
            'email'    => $validated['email'],
            'password' => Hash::make($validated['password']),
            'role'     => $validated['role'],
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Yeni kullanıcı başarıyla oluşturuldu!',
            'user' => $user
        ], 201);
    }

    /**
     * 3. Tüm Kullanıcıları Listeleme
     */
    public function listUsers()
    {
        // Şifre hariç tüm kullanıcıları çekiyoruz
        $users = User::select('id', 'name', 'email', 'role', 'created_at')
                     ->orderBy('created_at', 'desc')
                     ->get();
        
        return response()->json([
            'success' => true,
            'data' => $users
        ]);
    }
}