FROM maven:3.9.6-eclipse-temurin-17
WORKDIR /app
COPY . .
RUN --mount=type=cache,target=/root/.m2 mvn -B clean package -DskipTests -Dmaven.wagon.http.retryHandler.count=10
EXPOSE 8080
CMD ["java","-jar","target/jira-app-1.0.0.jar"]