from flask import Flask, request, jsonify
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy
import os

app = Flask(__name__)
CORS(app)

# Configure database via env var DATABASE_URI. Example:
# mysql+pymysql://user:password@localhost:3306/todo_db
# If DATABASE_URI is not set, fall back to a local SQLite database for
# easy local development.
db_file = os.path.join(os.path.dirname(__file__), 'todo.db')
default_sqlite = 'sqlite:///' + db_file.replace('\\', '/')
app.config['SQLALCHEMY_DATABASE_URI'] = os.getenv('mysql+pymysql://root:root@1234@localhost:3306/todo_db', default_sqlite)
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

db = SQLAlchemy(app)


class Task(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    text = db.Column(db.String(255), nullable=False)
    done = db.Column(db.Boolean, default=False)

    def to_dict(self):
        return {'id': self.id, 'text': self.text, 'done': self.done}


@app.route('/api/tasks', methods=['GET'])
def list_tasks():
    tasks = Task.query.order_by(Task.id).all()
    return jsonify([t.to_dict() for t in tasks])


@app.route('/api/tasks', methods=['POST'])
def create_task():
    data = request.get_json() or {}
    text = data.get('text', '').strip()
    if not text:
        return jsonify({'error': 'text required'}), 400
    task = Task(text=text)
    db.session.add(task)
    db.session.commit()
    return jsonify(task.to_dict()), 201


@app.route('/api/tasks/<int:task_id>', methods=['PUT'])
def update_task(task_id):
    task = Task.query.get_or_404(task_id)
    data = request.get_json() or {}
    if 'text' in data:
        task.text = data['text']
    if 'done' in data:
        task.done = bool(data['done'])
    db.session.commit()
    return jsonify(task.to_dict())


@app.route('/api/tasks/<int:task_id>', methods=['DELETE'])
def delete_task(task_id):
    task = Task.query.get_or_404(task_id)
    db.session.delete(task)
    db.session.commit()
    return jsonify({'success': True})


@app.route('/api/init-db', methods=['POST'])
def init_db():
    # Danger: destructive. Use for quick local setup only.
    db.drop_all()
    db.create_all()
    return jsonify({'success': True})


if __name__ == '__main__':
    # For local development only
    app.run(host='0.0.0.0', port=5000, debug=True)
