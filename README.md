# 일정 관리 웹사이트

Python Flask 기반의 캘린더 일정 관리 웹 애플리케이션입니다.

## 주요 기능

- **캘린더 뷰** - 월간/주간/목록 보기 전환
- **일정 CRUD** - 일정 추가, 조회, 수정, 삭제
- **카테고리 분류** - 업무(파랑), 개인(초록), 기타(노랑) 색상별 분류
- **직관적 UI** - 날짜 클릭으로 일정 추가, 일정 클릭으로 수정/삭제

## 기술 스택

- **Backend**: Flask, SQLAlchemy
- **Database**: SQLite
- **Frontend**: HTML/CSS/JavaScript, FullCalendar.js (CDN)

## 설치 및 실행

```bash
pip install -r requirements.txt
python app.py
```

브라우저에서 http://localhost:5000 접속

## 프로젝트 구조

```
├── app.py              # Flask 앱 + REST API
├── models.py           # SQLAlchemy 데이터 모델
├── requirements.txt    # Python 의존성
├── templates/
│   └── index.html      # 메인 페이지 (캘린더 + 모달)
└── static/
    ├── style.css       # 스타일시트
    └── script.js       # 프론트엔드 로직
```

## API 엔드포인트

| 메서드 | 경로 | 설명 |
|--------|------|------|
| GET | `/api/events` | 전체 일정 조회 |
| POST | `/api/events` | 일정 추가 |
| PUT | `/api/events/<id>` | 일정 수정 |
| DELETE | `/api/events/<id>` | 일정 삭제 |
