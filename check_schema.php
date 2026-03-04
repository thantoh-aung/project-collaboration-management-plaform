<?php
require 'vendor/autoload.php';
$app = require_once 'bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

$table = 'pre_project_chats';
if (Schema::hasTable($table)) {
    echo "Table $table exists.\n";
    $columns = Schema::getColumnListing($table);
    echo "Columns: " . implode(', ', $columns) . "\n";
    
    if (in_array('project_id', $columns)) {
        echo "Column project_id exists.\n";
    } else {
        echo "Column project_id does NOT exist.\n";
    }
} else {
    echo "Table $table does NOT exist.\n";
}

$workspaces = 'workspaces';
if (Schema::hasTable($workspaces)) {
    echo "Table $workspaces exists.\n";
    $columns = Schema::getColumnListing($workspaces);
    echo "Columns: " . implode(', ', $columns) . "\n";
}
