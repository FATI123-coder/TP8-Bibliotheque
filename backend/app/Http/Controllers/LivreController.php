<?php

namespace App\Http\Controllers;

use App\Models\Livre;
use Illuminate\Http\Request;

class LivreController extends Controller
{
    // a. Consulter tous les livres
    public function index()
    {
        $livres = Livre::all();

        return response()->json([
            'data' => $livres
        ], 200);
    }

    // b. Consulter un livre par son identifiant
    public function show($id)
    {
        $livre = Livre::find($id);

        if (!$livre) {
            return response()->json([
                'message' => 'Livre introuvable'
            ], 404);
        }

        return response()->json([
            'data' => $livre
        ], 200);
    }

    // c. Ajouter un nouveau livre
    public function store(Request $request)
    {
        $validated = $request->validate([
            'titre' => 'required|string|max:255',
            'auteur' => 'required|string|max:150',
            'prix' => 'required|numeric|min:0',
            'quantite' => 'required|integer|min:0',
        ]);

        $livre = Livre::create($validated);

        return response()->json([
            'message' => 'Livre ajouté avec succès',
            'data' => $livre
        ], 201);
    }
}
