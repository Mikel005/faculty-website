from pathlib import Path

from flask import Flask, render_template, jsonify, request, redirect, url_for, flash
from flask_sqlalchemy import SQLAlchemy
from flask_login import LoginManager, UserMixin, login_user, login_required, logout_user, current_user
from werkzeug.security import generate_password_hash, check_password_hash

BASE_DIR = Path(__file__).resolve().parent.parent
INSTANCE_DIR = BASE_DIR / "instance"
INSTANCE_DIR.mkdir(exist_ok=True)
DATABASE_PATH = INSTANCE_DIR / "site.db"

app = Flask(__name__, instance_path=str(INSTANCE_DIR))
app.config["SECRET_KEY"] = "gou-cit-secret-key-2026"
app.config["SQLALCHEMY_DATABASE_URI"] = f"sqlite:///{DATABASE_PATH.as_posix()}"
app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False

db = SQLAlchemy(app)
login_manager = LoginManager(app)
login_manager.login_view = "login"

FACULTY_PROFILE = {
    "name": "Faculty of Computing and Information Technology",
    "short_name": "FACIT",
    "university": "Godfrey Okoye University",
    "location": "Thinkers Corner, Emene, Enugu State, Nigeria",
    "email": "info@gouni.edu.ng",
    "phones": ["+234 913 427 3215", "+234 706 175 6730"],
    "office_hours": "Monday - Friday, 8:00 AM - 4:00 PM",
    "map_url": "https://www.google.com/maps/search/?api=1&query=Thinkers+Corner,+Emene,+Enugu+State,+Nigeria",
}

PORTAL_LINKS = [
    {"title": "Admission Portal", "href": "https://gouni.edu.ng/fill-admission-form/"},
    {"title": "Apply Online", "href": "https://admission.gouni.edu.ng"},
    {"title": "Fees Portal", "href": "https://fees.gouni.edu.ng/"},
    {"title": "Student Portal", "href": "https://student.erp.gouni.edu.ng/"},
    {"title": "Academic Calendar", "href": "https://gouni.edu.ng/academic-calendar/"},
    {"title": "Postgraduate School", "href": "https://pg.gouni.edu.ng/"},
    {"title": "Online Learning", "href": "https://onlinelearning.gouni.edu.ng/"},
    {"title": "Library", "href": "https://gouni.mlasolutions.com/"},
    {"title": "GOUNI Radio", "href": "https://1069gouniradio.com/"},
]

PROGRAMME_CATALOG = [
    {
        "name": "Computer Science",
        "requirements": "5 O'Level credits including English Language and Mathematics; minimum JAMB score 150.",
        "entry_route": "UTME, Direct Entry, or JUPEB.",
        "focus": "Programming, algorithms, artificial intelligence, systems design, and applied computing.",
    },
    {
        "name": "Software Engineering",
        "requirements": "5 O'Level credits including English Language and Mathematics; minimum JAMB score 150 under GOUNI's other programmes benchmark.",
        "entry_route": "UTME, Direct Entry, or JUPEB.",
        "focus": "Software modelling, quality assurance, agile delivery, product thinking, and live projects.",
    },
    {
        "name": "Cybersecurity",
        "requirements": "5 O'Level credits including English Language and Mathematics; minimum JAMB score 150 under GOUNI's other programmes benchmark.",
        "entry_route": "UTME, Direct Entry, or JUPEB.",
        "focus": "Digital defence, ethical hacking, cyber law, forensics, and secure systems practice.",
    },
    {
        "name": "Data Science",
        "requirements": "5 O'Level credits including English Language and Mathematics; minimum JAMB score 150 under GOUNI's other programmes benchmark.",
        "entry_route": "UTME, Direct Entry, or JUPEB.",
        "focus": "Data management, analytics, machine learning, and evidence-based decision support.",
    },
]

NEWS_ARCHIVE_URL = "https://gouni.edu.ng/"


class User(db.Model, UserMixin):
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(20), unique=True, nullable=False)
    password = db.Column(db.String(60), nullable=False)


class Department(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    dept_id = db.Column(db.String(20), unique=True, nullable=False)
    icon = db.Column(db.String(10), nullable=False)
    name = db.Column(db.String(100), nullable=False)
    short = db.Column(db.String(10), nullable=False)
    desc = db.Column(db.Text, nullable=False)
    head = db.Column(db.String(100), nullable=False)
    students = db.Column(db.Integer, default=0)
    programmes = db.Column(db.Integer, default=0)


class ResearchItem(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    num = db.Column(db.String(10), nullable=False)
    title = db.Column(db.String(200), nullable=False)
    lead = db.Column(db.String(100), nullable=False)
    papers = db.Column(db.Integer, default=0)
    period = db.Column(db.String(50), nullable=False)
    dept = db.Column(db.String(100), nullable=False)
    tag = db.Column(db.String(50), nullable=False)


class FacultyMember(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    role = db.Column(db.String(100), nullable=False)
    dept = db.Column(db.String(100), nullable=False)
    emoji = db.Column(db.String(10), nullable=False)
    papers = db.Column(db.Integer, default=0)
    years = db.Column(db.Integer, default=0)


class NewsArticle(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    tag = db.Column(db.String(50), nullable=False)
    featured = db.Column(db.Boolean, default=False)
    title = db.Column(db.String(200), nullable=False)
    author = db.Column(db.String(100))
    dept = db.Column(db.String(100))
    date = db.Column(db.String(50), nullable=False)
    summary = db.Column(db.Text)
    url = db.Column(db.String(300), default="https://gouni.edu.ng")


class Stat(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    num = db.Column(db.String(20), nullable=False)
    suffix = db.Column(db.String(10))
    label = db.Column(db.String(100), nullable=False)


class Admission(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(100), nullable=False)
    href = db.Column(db.String(200), default="#")


@login_manager.user_loader
def load_user(user_id):
    return User.query.get(int(user_id))


@app.context_processor
def inject_site_context():
    return {
        "faculty_profile": FACULTY_PROFILE,
        "portal_links": PORTAL_LINKS,
        "programme_catalog": PROGRAMME_CATALOG,
        "news_archive_url": NEWS_ARCHIVE_URL,
    }


@app.route("/")
def index():
    departments = Department.query.order_by(Department.id).all()
    research = ResearchItem.query.order_by(ResearchItem.id).all()
    faculty = FacultyMember.query.order_by(FacultyMember.id).all()
    news_items = NewsArticle.query.order_by(NewsArticle.featured.desc(), NewsArticle.id).all()
    stats = Stat.query.order_by(Stat.id).all()
    admissions_list = Admission.query.order_by(Admission.id).all()
    return render_template(
        "index.html",
        departments=departments,
        research=research,
        faculty=faculty,
        news=news_items,
        stats=stats,
        admissions=admissions_list,
    )


@app.route("/department/<dept_id>")
def department(dept_id):
    dept = Department.query.filter_by(dept_id=dept_id).first_or_404()
    dept_research = ResearchItem.query.filter_by(dept=dept.name).order_by(ResearchItem.id).all()
    dept_faculty = FacultyMember.query.filter_by(dept=dept.name).order_by(FacultyMember.id).all()
    return render_template("department.html", dept=dept, research=dept_research, faculty=dept_faculty)


@app.route("/research")
def research():
    research_list = ResearchItem.query.order_by(ResearchItem.id).all()
    return render_template("research.html", research=research_list)


@app.route("/faculty")
def faculty():
    faculty_list = FacultyMember.query.order_by(FacultyMember.id).all()
    departments = Department.query.order_by(Department.id).all()
    return render_template("faculty.html", faculty=faculty_list, departments=departments)


@app.route("/news")
def news():
    news_list = NewsArticle.query.order_by(NewsArticle.featured.desc(), NewsArticle.id).all()
    return render_template("news.html", news=news_list)


@app.route("/admissions")
def admissions():
    admissions_list = Admission.query.order_by(Admission.id).all()
    return render_template("admissions.html", admissions=admissions_list)


@app.route("/contact")
def contact():
    return render_template("contact.html")


@app.route("/api/stats")
def api_stats():
    stats = Stat.query.order_by(Stat.id).all()
    return jsonify([{"num": s.num, "suffix": s.suffix, "label": s.label} for s in stats])


@app.route("/api/departments")
def api_departments():
    departments = Department.query.order_by(Department.id).all()
    return jsonify([{"id": d.dept_id, "icon": d.icon, "name": d.name} for d in departments])


@app.route("/api/events")
def api_events():
    import json
    import os

    data_path = os.path.join(app.root_path, "static", "data", "events.json")
    with open(data_path, "r", encoding="utf-8") as file_handle:
        events = json.load(file_handle)
    return jsonify(events)


@app.route("/events")
def events():
    return render_template("events.html")


@app.route("/admin/login", methods=["GET", "POST"])
def login():
    if current_user.is_authenticated:
        return redirect(url_for("admin_dashboard"))
    if request.method == "POST":
        user = User.query.filter_by(username=request.form.get("username")).first()
        if user and check_password_hash(user.password, request.form.get("password")):
            login_user(user)
            return redirect(url_for("admin_dashboard"))
        flash("Login unsuccessful. Please check username and password.", "danger")
    return render_template("admin/login.html")


@app.route("/admin/logout")
@login_required
def logout():
    logout_user()
    return redirect(url_for("index"))


@app.route("/admin/dashboard")
@login_required
def admin_dashboard():
    return render_template(
        "admin/dashboard.html",
        depts=Department.query.order_by(Department.id).all(),
        research=ResearchItem.query.order_by(ResearchItem.id).all(),
        faculty=FacultyMember.query.order_by(FacultyMember.id).all(),
        news=NewsArticle.query.order_by(NewsArticle.id).all(),
        stats=Stat.query.order_by(Stat.id).all(),
        admissions=Admission.query.order_by(Admission.id).all(),
    )


@app.route("/admin/department/add", methods=["POST"])
@login_required
def add_department():
    try:
        dept = Department(
            dept_id=request.form.get("dept_id"),
            icon=request.form.get("icon"),
            name=request.form.get("name"),
            short=request.form.get("short"),
            desc=request.form.get("desc"),
            head=request.form.get("head"),
            students=int(request.form.get("students", 0)),
            programmes=int(request.form.get("programmes", 0)),
        )
        db.session.add(dept)
        db.session.commit()
    except Exception as error:
        db.session.rollback()
        flash(f"Error adding department: {error}", "danger")
    return redirect(url_for("admin_dashboard"))


@app.route("/admin/department/delete/<int:id>")
@login_required
def delete_department(id):
    dept = Department.query.get_or_404(id)
    db.session.delete(dept)
    db.session.commit()
    return redirect(url_for("admin_dashboard"))


@app.errorhandler(404)
def not_found(error):
    return render_template("404.html"), 404


def seed_data():
    if User.query.first():
        return

    admin = User(username="admin", password=generate_password_hash("admin123"))
    db.session.add(admin)

    departments = [
        {
            "dept_id": "cs",
            "icon": "💻",
            "name": "Computer Science",
            "short": "CS",
            "desc": "Computer Science at FACIT grounds students in programming, algorithms, systems thinking, and emerging technologies within GOUNI's smart, practice-led computing environment.",
            "head": "Dr. Franklin Uchenna Okebanama",
            "programmes": 1,
        },
        {
            "dept_id": "se",
            "icon": "🛠️",
            "name": "Software Engineering",
            "short": "SE",
            "desc": "Software Engineering trains students to design, model, test, deploy, and maintain dependable software products using current engineering workflows and team-based projects.",
            "head": "Dr. Callistus Ugorji",
            "programmes": 1,
        },
        {
            "dept_id": "cyber",
            "icon": "🔐",
            "name": "Cybersecurity",
            "short": "CYB",
            "desc": "Cybersecurity prepares students for secure computing, ethical hacking, cyber law, digital forensics, and practical defence of data, networks, and digital infrastructure.",
            "head": "Engr. Kingsley Chibueze",
            "programmes": 1,
        },
        {
            "dept_id": "ds",
            "icon": "📊",
            "name": "Data Science",
            "short": "DS",
            "desc": "Data Science combines statistics, computing, and machine learning so students can manage data responsibly and turn evidence into useful decisions and innovations.",
            "head": "FACIT Academic Team",
            "programmes": 1,
        },
    ]
    for department_item in departments:
        db.session.add(Department(**department_item))

    research_items = [
        {
            "num": "01",
            "title": "Artificial Intelligence, Machine Learning, and Big Data Analytics",
            "lead": "Directorate of Research and Innovation",
            "period": "2025-2026",
            "dept": "Data Science",
            "tag": "AI / Data",
        },
        {
            "num": "02",
            "title": "Cybersecurity, Digital Forensics, and Ethical Hacking Practice",
            "lead": "Directorate of Research and Innovation",
            "period": "2025-2026",
            "dept": "Cybersecurity",
            "tag": "Security",
        },
        {
            "num": "03",
            "title": "Software Systems, UI/UX, and Applied Product Innovation",
            "lead": "Directorate of Research and Innovation",
            "period": "2025-2026",
            "dept": "Software Engineering",
            "tag": "Engineering",
        },
    ]
    for research_item in research_items:
        db.session.add(ResearchItem(**research_item))

    faculty_members = [
        {"name": "Prof. Dr. Ndidiamaka M. Ozofor", "role": "Dean, FACIT", "dept": "Computer Science", "emoji": "🎓"},
        {
            "name": "Dr. Franklin Uchenna Okebanama",
            "role": "Sub-Dean and Acting Head, Computer Science",
            "dept": "Computer Science",
            "emoji": "🧠",
        },
        {
            "name": "Dr. Callistus Ugorji",
            "role": "Acting Head, Software Engineering",
            "dept": "Software Engineering",
            "emoji": "🧩",
        },
        {
            "name": "Engr. Kingsley Chibueze",
            "role": "Acting Head, Cybersecurity",
            "dept": "Cybersecurity",
            "emoji": "🛡️",
        },
        {"name": "Dr. Salmon Isiaka", "role": "Lecturer", "dept": "Software Engineering", "emoji": "📘"},
        {"name": "Dr. Echezona", "role": "Lecturer, Data Management", "dept": "Data Science", "emoji": "📈"},
    ]
    for faculty_member in faculty_members:
        db.session.add(FacultyMember(**faculty_member))

    news_items = [
        {
            "tag": "Admissions",
            "featured": True,
            "title": "National benchmarks are set, and Godfrey Okoye University is ready to lead the 2026 admissions cycle.",
            "author": "Rebecca Uchenta",
            "dept": "University-wide",
            "date": "May 12, 2026",
            "summary": "GOUNI confirmed that the 2026 national admissions benchmark is 150 and positioned its admission process to align with national standards for the new cycle.",
            "url": "https://gouni.edu.ng/national-benchmarks-are-set-and-godfrey-okoye-university-is-ready-to-lead-the-2026-admissions-cycle/",
        },
        {
            "tag": "Accreditation",
            "featured": False,
            "title": "Godfrey Okoye University Secures Full Accreditation for the College of Medicine, Management, Education, and the Sciences.",
            "author": "Rebecca Uchenta",
            "dept": "University-wide",
            "date": "May 10, 2026",
            "summary": "The university announced full accreditation across multiple programmes, including Computer Science, strengthening the academic standing of the wider GOUNI ecosystem.",
            "url": "https://gouni.edu.ng/godfrey-okoye-university-secures-full-accreditation-for-the-college-of-medicine-management-education-and-the-sciences/",
        },
        {
            "tag": "Achievement",
            "featured": False,
            "title": "Proof that GoUni students are built for innovation and impact.",
            "author": "Rebecca Uchenta",
            "dept": "FACIT",
            "date": "January 8, 2026",
            "summary": "FACIT student Ezika Chinweike Prince advanced to the national stage of the Huawei ICT Competition, highlighting GOUNI's investment in cloud, AI, and data skills.",
            "url": "https://gouni.edu.ng/proof-that-gouni-students-are-built-for-innovation-and-impact/",
        },
        {
            "tag": "Innovation",
            "featured": False,
            "title": "GENCOACH EMERGES WINNER OF THE ENUGU CAMPUS HACKATHON GOUNI PITCH!",
            "author": "Rebecca Uchenta",
            "dept": "FACIT",
            "date": "October 9, 2025",
            "summary": "Teams led largely by FACIT students showcased practical tech solutions at the Enugu Campus Hackathon, with Gencoach winning the campus pitch round.",
            "url": "https://gouni.edu.ng/gencoach-emerges-winner-of-the-enugu-campus-hackathon-gouni-pitch/",
        },
        {
            "tag": "Campus Life",
            "featured": False,
            "title": "GOU Management Promotes Talents",
            "author": "Rebecca Uchenta",
            "dept": "FACIT",
            "date": "December 4, 2025",
            "summary": "During the 13th Convocation creativity events, the Faculty of Computing and Information Technology placed first in the faculty dance competition.",
            "url": "https://gouni.edu.ng/gou-management-promotes-talents/",
        },
    ]
    for news_item in news_items:
        db.session.add(NewsArticle(**news_item))

    stats = [
        {"num": "2009", "suffix": "", "label": "Established"},
        {"num": "4", "suffix": "", "label": "Departments"},
        {"num": "150", "suffix": "+", "label": "JAMB Cut-off"},
        {"num": "2026/27", "suffix": "", "label": "Admissions Cycle"},
    ]
    for stat in stats:
        db.session.add(Stat(**stat))

    admission_links = [
        {"title": "Apply for 2026/2027 Admission", "href": "https://gouni.edu.ng/fill-admission-form/"},
        {"title": "Fees and Payment Portal", "href": "https://fees.gouni.edu.ng/"},
        {"title": "Academic Calendar", "href": "https://gouni.edu.ng/academic-calendar/"},
        {"title": "Student Portal", "href": "https://student.erp.gouni.edu.ng/"},
        {"title": "Postgraduate School", "href": "https://pg.gouni.edu.ng/"},
        {"title": "Online Learning Portal", "href": "https://onlinelearning.gouni.edu.ng/"},
    ]
    for admission_link in admission_links:
        db.session.add(Admission(**admission_link))

    db.session.commit()


def initialize_database():
    with app.app_context():
        db.create_all()
        seed_data()


initialize_database()


if __name__ == "__main__":
    app.run(debug=True, port=11000)
