<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ProfessionalRole;
use Illuminate\Http\Request;

class ProfessionalRoleController extends Controller
{
    public function index(Request $request)
    {
        $query = $request->input('q');
        
        $roles = ProfessionalRole::query()
            ->when($query, function ($q) use ($query) {
                return $q->where('name', 'like', '%' . $query . '%');
            })
            ->limit(10)
            ->get();
            
        return response()->json($roles);
    }
}
