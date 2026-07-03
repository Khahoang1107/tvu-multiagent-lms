import os
import sys
from pathlib import Path

print('--- Gemini SDK & Key Check ---')

try:
    from dotenv import load_dotenv
    for env_file in (
        Path('services/multiagent/.env'),
        Path('services/lms-api/.env'),
    ):
        if env_file.exists():
            load_dotenv(env_file, override=False)
except Exception as e:
    print('dotenv load skipped ->', repr(e))

# Check env
key = os.getenv('GEMINI_API_KEY')
if key:
    print('GEMINI_API_KEY found (prefix):', key[:8] + '...')
    os.environ['GOOGLE_API_KEY'] = key
else:
    print('GEMINI_API_KEY not set')

# Check import
try:
    import google.generativeai as genai
    print('google.generativeai import: OK')
    try:
        # Show version if available
        v = getattr(genai, '__version__', None)
        if v:
            print('google.generativeai version:', v)
    except Exception:
        pass
except Exception as e:
    print('google.generativeai import: FAILED ->', repr(e))
    sys.exit(2)

print('Done')
