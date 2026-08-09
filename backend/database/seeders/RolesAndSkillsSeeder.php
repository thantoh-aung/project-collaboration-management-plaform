<?php

namespace Database\Seeders;

use App\Models\ProfessionalRole;
use App\Models\Skill;
use App\Models\Industry;
use Illuminate\Database\Seeder;

class RolesAndSkillsSeeder extends Seeder
{
    public function run(): void
    {
        $roles = [
            'Full-Stack Developer',
            'Frontend Developer',
            'Backend Developer',
            'UI/UX Designer',
            'Mobile App Developer',
            'Data Scientist',
            'DevOps Engineer',
            'Project Manager',
            'Product Designer',
            'Graphic Designer',
            'Content Writer',
            'Digital Marketer',
            'QA Engineer',
            'Security Analyst',
            'Virtual Assistant',
        ];

        foreach ($roles as $role) {
            ProfessionalRole::firstOrCreate(['name' => $role]);
        }

        $skills = [
            'React', 'Vue', 'Angular', 'Next.js', 'Vite',
            'PHP', 'Laravel', 'Symfony', 'Node.js', 'Express',
            'Python', 'Django', 'Flask', 'FastAPI',
            'Java', 'Spring Boot', 'Kotlin', 'Swift', 'Flutter', 'React Native',
            'JavaScript', 'TypeScript', 'HTML5', 'CSS3', 'Tailwind CSS',
            'MySQL', 'PostgreSQL', 'MongoDB', 'Redis', 'SQLite',
            'AWS', 'Azure', 'Google Cloud', 'Docker', 'Kubernetes',
            'Git', 'GitHub', 'GitLab', 'CI/CD',
            'Figma', 'Adobe XD', 'Photoshop', 'Illustrator',
            'SEO', 'SEM', 'Social Media Marketing', 'Copywriting',
        ];

        foreach ($skills as $skill) {
            Skill::firstOrCreate(['name' => $skill]);
        }

        $industries = [
            'Technology', 'Healthcare', 'Finance', 'Education', 'E-commerce',
            'Real Estate', 'Marketing', 'Legal', 'Manufacturing', 'Entertainment',
            'Fashion', 'Travel & Hospitality', 'Non-profit', 'Construction',
            'Agriculture', 'Automotive', 'Energy', 'Software Development',
            'Game Development', 'Design & Creative', 'Media', 'Consulting'
        ];

        foreach ($industries as $industry) {
            Industry::firstOrCreate(['name' => $industry]);
        }
    }
}
