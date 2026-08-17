<?php

namespace App\Http\Controllers;

use App\Models\Attachment;
use App\Models\Task;
use App\Services\NotificationService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class AttachmentController extends Controller
{
    public function store(Request $request, Task $task)
    {
        $user = $request->user();

        abort_unless($user && $user->can('update', $task), 403);

        $data = $request->validate([
            'file' => ['required', 'file', 'max:20480'],
        ]);

        $file = $data['file'];

        // Generate a unique object key to prevent path traversal and filename collisions.
        // Original filename is preserved in the 'filename' column for display purposes.
        $extension = $file->getClientOriginalExtension();
        $storedPath = "attachments/{$task->id}/" . Str::uuid() . ($extension ? ".{$extension}" : '');

        $disk = config('filesystems.default');
        $file->storeAs("attachments/{$task->id}", basename($storedPath), $disk);

        $attachment = Attachment::create([
            'task_id' => $task->id,
            'filename' => $file->getClientOriginalName(),
            'path' => $storedPath,
            'size' => $file->getSize(),
            'mime_type' => $file->getClientMimeType(),
        ]);

        NotificationService::attachmentAdded($task, $user, $file->getClientOriginalName());

        return response()->json([
            'attachment' => $attachment,
        ], 201);
    }

    public function destroy(Request $request, Attachment $attachment)
    {
        $user = $request->user();

        abort_unless($user && $user->can('update', $attachment->task), 403);

        if ($attachment->path) {
            Storage::disk(config('filesystems.default'))->delete($attachment->path);
        }

        $attachment->delete();

        return response()->json([
            'status' => 'ok',
        ]);
    }
}
