pipeline {
    agent any

    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }
        stage('Build Images') {
            steps {
                sh 'docker compose build'
            }
        }
        stage('Deploy Containers') {
            steps {
                sh 'docker compose down || true'
                sh 'docker compose up -d'
            }
        }
        stage('Verify') {
            steps {
                sh 'sleep 20'
                sh 'docker ps'
                sh 'curl -f http://localhost:8081'
            }
        }
    }
}
