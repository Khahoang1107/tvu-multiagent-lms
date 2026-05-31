import requests, json

r = requests.post('http://localhost:8001/quiz/generate', json={
    'student_id': 'STU001',
    'student_name': 'Nguyen Van A',
    'skill_states': [
        {'skill_id': 'soa_LO1', 'p_mastery': 0.28},
        {'skill_id': 'soa_LO2', 'p_mastery': 0.65}
    ],
    'num_questions': 3,
    'subject': 'SOA',
    'source_mode': 'auto'
})
data = r.json()
print('Quiz ID:', data.get('quiz_id'))
print('Source mode:', data.get('source_mode'))
print('Context used:', data.get('context_used'))
print('Adaptive note:', data.get('adaptive_note'))
for q in data.get('questions', []):
    print(f"Q{q['id']} [{q['difficulty']}/{q['bloom_level']}] Source: {q['source_label']}")
    print(f"  {q['question'][:80]}")
