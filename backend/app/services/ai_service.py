from openai import OpenAI
from app.core.config import settings
from loguru import logger
import json
import re

print("OPENAI KEY EXISTS:", bool(settings.OPENAI_API_KEY))

class AIService:
    def __init__(self):
        if settings.OPENAI_API_KEY:
            self.client = OpenAI(api_key=settings.OPENAI_API_KEY)
        else:
            self.client = None
            logger.warning("OPENAI_API_KEY not set")

    def _safe_generate(self, prompt: str):
        if not self.client:
            return ""

        try:
            response = self.client.chat.completions.create(
                model="gpt-4o-mini",
                messages=[
                    {"role": "system", "content": "You are an expert career advisor."},
                    {"role": "user", "content": prompt}
                ],
                temperature=0.7
            )
            return response.choices[0].message.content or ""

        except Exception as e:
            logger.error(f"OpenAI API error: {e}")
            return ""

    def _extract_json(self, text: str) -> dict | list:
        """Extract JSON from markdown code blocks or raw text."""
        cleaned = re.sub(r"```(?:json)?", "", text).replace("```", "").strip()
        return json.loads(cleaned)

    def get_career_recommendations(self, assessment_data: dict, user_profile: dict) -> list:
        prompt = f"""
You are a professional career advisor. Based on the following assessment results and user profile,
provide exactly 5 career recommendations in JSON format.

Assessment Data: {json.dumps(assessment_data)}
User Profile: {json.dumps(user_profile)}

Respond ONLY with a JSON array (no markdown, no explanation) like:
[
  {{
    "title": "Career Title",
    "match_percentage": 92,
    "description": "Brief description",
    "required_skills": ["skill1", "skill2"],
    "growth_outlook": "Excellent",
    "avg_salary": "$120,000",
    "time_to_transition": "6-12 months",
    "why_good_fit": "Reason based on assessment"
  }}
]
"""
        text = self._safe_generate(prompt)
        if not text:
            return self._mock_career_recommendations()
        try:
            return self._extract_json(text)
        except Exception:
            logger.error("Failed to parse career recommendations JSON")
            return self._mock_career_recommendations()

    def analyze_resume(self, resume_text: str, target_career: str = "") -> dict:
        prompt = f"""
Analyze this resume and provide structured feedback. Target career: {target_career or "General tech roles"}

Resume Text:
{resume_text[:3000]}

Respond ONLY with JSON (no markdown):
{{
  "score": 75,
  "extracted_skills": ["Python", "React"],
  "missing_skills": ["Docker", "Kubernetes"],
  "education": [{{"degree": "B.Tech", "institution": "XYZ University", "year": "2020"}}],
  "experience": [{{"role": "Developer", "company": "ABC Corp", "duration": "2 years"}}],
  "certifications": ["AWS Certified"],
  "suggestions": ["Add quantified achievements", "Include LinkedIn profile"],
  "strengths": ["Strong technical skills", "Good project experience"],
  "weaknesses": ["Missing cloud skills", "No management experience"]
}}
"""
        text = self._safe_generate(prompt)
        if not text:
            return self._mock_resume_analysis()
        try:
            return self._extract_json(text)
        except Exception:
            return self._mock_resume_analysis()

    def generate_roadmap(self, target_career: str, current_skills: list, years_experience: int) -> dict:
        prompt = f"""
Create a detailed learning roadmap for someone targeting: {target_career}
Current skills: {current_skills}
Years of experience: {years_experience}

Respond ONLY with JSON (no markdown):
{{
  "duration_months": 12,
  "milestones": [
    {{"month": 1, "title": "Foundation", "tasks": ["task1"], "completed": false}},
    {{"month": 3, "title": "Core Skills", "tasks": ["task1"], "completed": false}},
    {{"month": 6, "title": "Advanced Topics", "tasks": ["task1"], "completed": false}},
    {{"month": 9, "title": "Projects", "tasks": ["task1"], "completed": false}},
    {{"month": 12, "title": "Job Ready", "tasks": ["task1"], "completed": false}}
  ],
  "courses": [
    {{"title": "Course Name", "platform": "Coursera", "duration": "4 weeks", "url": "https://coursera.org", "priority": "high"}}
  ],
  "projects": [
    {{"title": "Project Name", "description": "Brief description", "skills_covered": ["skill1"], "difficulty": "intermediate"}}
  ]
}}
"""
        text = self._safe_generate(prompt)
        if not text:
            return self._mock_roadmap(target_career)
        try:
            return self._extract_json(text)
        except Exception:
            return self._mock_roadmap(target_career)

    def chat(self, messages: list, user_context: dict) -> str:
        history_text = "\n".join(
            [f"{m['role'].upper()}: {m['content']}" for m in messages[-8:]]
        )

        prompt = f"""
You are CareerPilot AI.

User context:
{json.dumps(user_context)}

Conversation:
{history_text}

Give helpful career advice.
"""

        response = self._safe_generate(prompt)

        if not response:
            return "⚠️ AI is currently unavailable (OpenAI quota finished). Please try again later."

        return response

    def get_salary_insights(self, job_title: str, country: str, years_experience: int, skills: list) -> dict:
        prompt = f"""
Provide salary insights for: {job_title} in {country} with {years_experience} years experience.
Skills: {skills}

Respond ONLY with JSON (no markdown):
{{
  "job_title": "{job_title}",
  "country": "{country}",
  "currency": "USD",
  "entry_level": 60000,
  "mid_level": 90000,
  "senior_level": 130000,
  "your_estimate": 85000,
  "percentile": 65,
  "top_paying_companies": ["Google", "Meta", "Amazon"],
  "top_paying_cities": ["San Francisco", "New York", "Seattle"],
  "salary_by_skill": [{{"skill": "Python", "premium": 15}}, {{"skill": "ML", "premium": 25}}],
  "yoy_growth": 8.5,
  "demand_level": "High"
}}
"""
        text = self._safe_generate(prompt)
        if not text:
            return self._mock_salary(job_title, country)
        try:
            return self._extract_json(text)
        except Exception:
            return self._mock_salary(job_title, country)

    def generate_interview_questions(self, job_title: str, difficulty: str, count: int) -> list:
        prompt = f"""
Generate {count} interview questions for: {job_title} at {difficulty} difficulty.

Respond ONLY with JSON array (no markdown):
[
  {{
    "question": "Question text?",
    "category": "Technical/Behavioral/Situational",
    "difficulty": "{difficulty}",
    "tip": "Answer tip",
    "sample_answer": "Brief sample answer"
  }}
]
"""
        text = self._safe_generate(prompt)
        if not text:
            return self._mock_interview_questions(job_title, count)
        try:
            return self._extract_json(text)
        except Exception:
            return self._mock_interview_questions(job_title, count)

    def compare_careers(self, career1: str, career2: str, user_skills: list) -> dict:
        prompt = f"""
Compare these two careers for someone with skills: {user_skills}
Career 1: {career1}
Career 2: {career2}

Respond ONLY with JSON (no markdown):
{{
  "career1": {{
    "title": "{career1}",
    "match_score": 78,
    "avg_salary": "$110,000",
    "growth_rate": "15%",
    "demand": "High",
    "skills_match": ["Python", "SQL"],
    "skills_gap": ["Cloud", "DevOps"],
    "pros": ["High salary", "Remote friendly"],
    "cons": ["Competitive field", "Requires constant learning"],
    "time_to_ready": "6 months"
  }},
  "career2": {{
    "title": "{career2}",
    "match_score": 65,
    "avg_salary": "$95,000",
    "growth_rate": "12%",
    "demand": "Medium",
    "skills_match": ["Communication", "Analysis"],
    "skills_gap": ["Management", "Strategy"],
    "pros": ["Work-life balance", "Diverse industries"],
    "cons": ["Lower ceiling", "Less technical"],
    "time_to_ready": "3 months"
  }},
  "recommendation": "Career 1 is better suited because...",
  "verdict": "career1"
}}
"""
        text = self._safe_generate(prompt)
        if not text:
            return self._mock_career_comparison(career1, career2)
        try:
            return self._extract_json(text)
        except Exception:
            return self._mock_career_comparison(career1, career2)

    def analyze_skill_gap(self, target_career: str, current_skills: list) -> dict:
        prompt = f"""
Analyze the skill gap for someone targeting: {target_career}
Current skills: {current_skills}

Respond ONLY with JSON (no markdown):
{{
  "target_career": "{target_career}",
  "overall_match": 62,
  "required_skills": [
    {{"skill": "Python", "importance": 95, "current_level": 80, "category": "Technical"}},
    {{"skill": "Machine Learning", "importance": 90, "current_level": 0, "category": "Technical"}}
  ],
  "strengths": ["Strong foundations", "Good problem solving"],
  "gaps": ["Cloud platforms", "MLOps"],
  "priority_skills": ["Docker", "TensorFlow"],
  "estimated_time_weeks": 24
}}
"""
        text = self._safe_generate(prompt)
        if not text:
            return self._mock_skill_gap(target_career, current_skills)
        try:
            return self._extract_json(text)
        except Exception:
            return self._mock_skill_gap(target_career, current_skills)

    # ── Mock data fallbacks ──────────────────────────────────────────────────

    def _mock_career_recommendations(self):
        return [
            {"title": "Full Stack Developer", "match_percentage": 92, "description": "Build end-to-end web applications", "required_skills": ["React", "Node.js", "PostgreSQL"], "growth_outlook": "Excellent", "avg_salary": "$115,000", "time_to_transition": "3-6 months", "why_good_fit": "Strong analytical skills match well"},
            {"title": "ML Engineer", "match_percentage": 85, "description": "Build and deploy machine learning models", "required_skills": ["Python", "TensorFlow", "MLOps"], "growth_outlook": "Excellent", "avg_salary": "$135,000", "time_to_transition": "6-12 months", "why_good_fit": "Good foundation in mathematics"},
            {"title": "DevOps Engineer", "match_percentage": 78, "description": "Bridge development and operations", "required_skills": ["Docker", "Kubernetes", "CI/CD"], "growth_outlook": "High", "avg_salary": "$120,000", "time_to_transition": "4-8 months", "why_good_fit": "Systems thinking aligns well"},
            {"title": "Product Manager", "match_percentage": 72, "description": "Define and ship great products", "required_skills": ["Roadmapping", "Analytics", "Communication"], "growth_outlook": "Good", "avg_salary": "$130,000", "time_to_transition": "6-12 months", "why_good_fit": "Leadership potential evident"},
            {"title": "Cloud Architect", "match_percentage": 68, "description": "Design scalable cloud infrastructure", "required_skills": ["AWS", "Azure", "Terraform"], "growth_outlook": "Excellent", "avg_salary": "$150,000", "time_to_transition": "12-18 months", "why_good_fit": "Problem-solving skills are key here"},
        ]

    def _mock_resume_analysis(self):
        return {"score": 72, "extracted_skills": ["Python", "JavaScript", "React", "SQL"], "missing_skills": ["Docker", "Kubernetes", "AWS", "CI/CD"], "education": [{"degree": "B.Tech Computer Science", "institution": "University", "year": "2022"}], "experience": [{"role": "Software Developer", "company": "Tech Corp", "duration": "2 years"}], "certifications": [], "suggestions": ["Add quantified achievements to experience", "Include a professional summary", "Add relevant certifications"], "strengths": ["Solid technical foundation", "Project diversity"], "weaknesses": ["Missing cloud/DevOps skills", "No leadership experience shown"]}

    def _mock_roadmap(self, target):
        return {"duration_months": 12, "milestones": [{"month": 1, "title": "Foundation", "tasks": ["Learn core concepts", "Set up dev environment"], "completed": False}, {"month": 3, "title": "Core Skills", "tasks": ["Complete primary course", "Build first project"], "completed": False}, {"month": 6, "title": "Advanced Topics", "tasks": ["Specialize in key areas", "Contribute to open source"], "completed": False}, {"month": 9, "title": "Portfolio Projects", "tasks": ["Build 3 portfolio projects", "Start networking"], "completed": False}, {"month": 12, "title": "Job Ready", "tasks": ["Polish resume", "Apply to positions"], "completed": False}], "courses": [{"title": f"Complete {target} Bootcamp", "platform": "Udemy", "duration": "40 hours", "url": "https://udemy.com", "priority": "high"}, {"title": "Advanced Concepts", "platform": "Coursera", "duration": "6 weeks", "url": "https://coursera.org", "priority": "medium"}], "projects": [{"title": "Portfolio Project 1", "description": "End-to-end application", "skills_covered": ["Core skills"], "difficulty": "intermediate"}, {"title": "Capstone Project", "description": "Production-grade system", "skills_covered": ["All skills"], "difficulty": "advanced"}]}

    def _mock_salary(self, job_title, country):
        return {"job_title": job_title, "country": country, "currency": "USD", "entry_level": 65000, "mid_level": 95000, "senior_level": 135000, "your_estimate": 90000, "percentile": 60, "top_paying_companies": ["Google", "Meta", "Apple", "Microsoft", "Amazon"], "top_paying_cities": ["San Francisco", "Seattle", "New York", "Austin"], "salary_by_skill": [{"skill": "Python", "premium": 15}, {"skill": "Machine Learning", "premium": 28}, {"skill": "Cloud", "premium": 20}], "yoy_growth": 7.5, "demand_level": "High"}

    def _mock_interview_questions(self, job_title, count):
        return [{"question": f"Tell me about your experience with {job_title} responsibilities.", "category": "Behavioral", "difficulty": "medium", "tip": "Use the STAR method", "sample_answer": "Describe a specific situation..."} for _ in range(min(count, 5))]

    def _mock_career_comparison(self, c1, c2):
        return {"career1": {"title": c1, "match_score": 78, "avg_salary": "$110,000", "growth_rate": "15%", "demand": "High", "skills_match": ["Technical skills"], "skills_gap": ["Specialized tools"], "pros": ["High demand", "Good salary"], "cons": ["Competitive"], "time_to_ready": "6 months"}, "career2": {"title": c2, "match_score": 65, "avg_salary": "$95,000", "growth_rate": "10%", "demand": "Medium", "skills_match": ["Soft skills"], "skills_gap": ["Domain knowledge"], "pros": ["Work-life balance"], "cons": ["Lower ceiling"], "time_to_ready": "3 months"}, "recommendation": f"{c1} appears to be a stronger match for your profile.", "verdict": "career1"}

    def _mock_skill_gap(self, target, skills):
        return {"target_career": target, "overall_match": 58, "required_skills": [{"skill": "Core Skill 1", "importance": 95, "current_level": 70, "category": "Technical"}, {"skill": "Core Skill 2", "importance": 85, "current_level": 40, "category": "Technical"}, {"skill": "Soft Skills", "importance": 75, "current_level": 80, "category": "Soft"}], "strengths": ["Existing technical foundation", "Communication skills"], "gaps": ["Domain-specific tools", "Advanced frameworks"], "priority_skills": ["Most needed skill", "Second priority skill"], "estimated_time_weeks": 20}
