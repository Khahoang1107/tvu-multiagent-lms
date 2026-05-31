import os
import sys

print('--- Gemini SDK & Key Check ---')

# Check env
key = os.getenv('GEMINI_API_KEY')
if key:
    print('GEMINI_API_KEY found (prefix):', key[:8] + '...')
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
