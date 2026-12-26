<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class MentorFeedback extends Model
{
    protected $table = 'mentor_feedbacks';

    protected $fillable = [
        'trainer_id',
        'student_id',
        'project_theme_id',
        'message',
    ];

    public function trainer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'trainer_id');
    }

    public function student(): BelongsTo
    {
        return $this->belongsTo(User::class, 'student_id');
    }

    public function projectTheme(): BelongsTo
    {
        return $this->belongsTo(ProjectTheme::class, 'project_theme_id');
    }
}
