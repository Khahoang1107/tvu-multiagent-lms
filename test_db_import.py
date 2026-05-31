from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
try:
    from lms_web.database.models import User, Course, CourseDocument, get_db_url
    print('imported lms_web.models')
except Exception as e:
    print('lms_web import failed:', e)
    try:
        from database.models import User, Course, CourseDocument, get_db_url
        print('imported database.models')
    except Exception as e2:
        print('database.models import failed:', e2)
        raise

try:
    db_path = get_db_url('d:/Multi-Agent/services/lms-api/database/lms.db')
    print('db_path', db_path)
    engine = create_engine(db_path, connect_args={'check_same_thread': False})
    SessionLocal = sessionmaker(bind=engine)
    db = SessionLocal()
    print('session ok')
    print('User count:', db.query(User).count())
    print('Course count:', db.query(Course).count())
except Exception as e:
    print('engine/session error:', e)
