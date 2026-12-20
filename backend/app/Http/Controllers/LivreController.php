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

        // Modifier un livre
    public function update(Request $request, $id)
    {
        $livre = Livre::find($id);

        if (!$livre) {
            return response()->json(['message' => 'Livre introuvable'], 404);
        }

        $validated = $request->validate([
            'titre'    => 'sometimes|required|string|max:255',
            'auteur'   => 'sometimes|required|string|max:150',
            'prix'     => 'sometimes|required|numeric|min:0',
            'quantite' => 'sometimes|required|integer|min:0',
        ]);

        $livre->update($validated);

        return response()->json([
            'message' => 'Livre modifié avec succès',
            'data'    => $livre
        ], 200);
    }

    // Supprimer un livre
    public function destroy($id)
    {
        $livre = Livre::find($id);

        if (!$livre) {
            return response()->json(['message' => 'Livre introuvable'], 404);
        }

        $livre->delete();

        return response()->json(['message' => 'Livre supprimé avec succès'], 200);
    }
}
