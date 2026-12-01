<?php

use App\Http\Controllers\DashboardController;
use App\Http\Controllers\LinearProgramController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render('welcome');
})->name('home');

Route::middleware(['auth'])->group(function () {
    Route::get('dashboard', DashboardController::class)->name('dashboard');
    Route::get('problems', [LinearProgramController::class, 'index'])->name('problems.index');
    Route::get('problems/create', [LinearProgramController::class, 'create'])->name('problems.create');
    Route::post('problems', [LinearProgramController::class, 'store'])->name('problems.store');
    Route::get('problems/{id}', [LinearProgramController::class, 'show'])->whereNumber('id')->name('problems.show');
    Route::delete('problems/{id}', [LinearProgramController::class, 'destroy'])->whereNumber('id')->name('problems.destroy');
});

require __DIR__.'/settings.php';
require __DIR__.'/auth.php';
