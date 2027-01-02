<?php

namespace Tests\Unit;

use App\Models\RpgClassLine;
use PHPUnit\Framework\TestCase;

class ClassRankProgressionTest extends TestCase
{
    public function test_regular_class_progression_ends_at_rank_a(): void
    {
        $this->assertSame('B', RpgClassLine::nextRankFor('C'));
        $this->assertSame('A', RpgClassLine::nextRankFor('B'));
        $this->assertNull(RpgClassLine::nextRankFor('A'));
        $this->assertNull(RpgClassLine::nextRankFor('S'));
    }
}
