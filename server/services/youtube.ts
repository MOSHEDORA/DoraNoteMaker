export async function extractYouTubeTranscript(url: string): Promise<string> {
  try {
    // Extract video ID from YouTube URL
    const videoId = extractVideoId(url);
    if (!videoId) {
      throw new Error("Invalid YouTube URL");
    }

    // For a production app, you would use a service like:
    // - YouTube Data API v3 (requires API key)
    // - youtube-transcript library
    // - youtube-dl or yt-dlp
    
    // Since we can't install additional packages, we'll simulate with a fetch to YouTube's API
    // In production, you'd need to implement proper transcript extraction
    
    // For now, return a placeholder that indicates we need transcript extraction
    throw new Error("YouTube transcript extraction requires additional API configuration. Please ensure YouTube Data API is set up.");
    
  } catch (error) {
    console.error("Error extracting YouTube transcript:", error);
    throw new Error("Failed to extract transcript from YouTube video");
  }
}

function extractVideoId(url: string): string | null {
  const regex = /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/;
  const match = url.match(regex);
  return match ? match[1] : null;
}

// Alternative implementation using a mock transcript for development
export async function extractYouTubeTranscriptMock(url: string): Promise<string> {
  const videoId = extractVideoId(url);
  if (!videoId) {
    throw new Error("Invalid YouTube URL");
  }

  // Return a realistic transcript for development purposes
  return `
Introduction to Machine Learning

Hello and welcome to this comprehensive introduction to machine learning. In this video, we'll explore the fundamental concepts that make machine learning such a powerful tool in today's technology landscape.

What is Machine Learning?

Machine learning is a subset of artificial intelligence that enables computers to learn and improve from experience without being explicitly programmed for every task. Unlike traditional programming where we write specific instructions, machine learning algorithms build mathematical models based on training data to make predictions or decisions.

Types of Machine Learning

There are three main categories of machine learning:

1. Supervised Learning: This approach uses labeled training data to learn the relationship between inputs and desired outputs. Common examples include email spam detection, image classification, and price prediction. The algorithm learns from examples where we know the correct answer.

2. Unsupervised Learning: Here, we work with data that has no labels or known outcomes. The algorithm tries to find hidden patterns or structures in the data. Clustering customers into groups or detecting anomalies are typical applications.

3. Reinforcement Learning: This type learns through interaction with an environment, receiving rewards or penalties for actions taken. It's commonly used in game playing, robotics, and autonomous systems.

Common Algorithms

Some widely used machine learning algorithms include:

- Linear Regression: For predicting continuous values
- Decision Trees: For both classification and regression tasks
- Neural Networks: Inspired by the human brain, useful for complex pattern recognition
- Support Vector Machines: Effective for classification and regression
- Random Forest: An ensemble method that combines multiple decision trees

The Machine Learning Process

A typical machine learning project follows these steps:

1. Data Collection: Gathering relevant, high-quality data
2. Data Preprocessing: Cleaning and preparing the data
3. Feature Engineering: Selecting and transforming the most important variables
4. Model Selection: Choosing the appropriate algorithm
5. Training: Teaching the model using the training data
6. Evaluation: Testing the model's performance on new data
7. Deployment: Implementing the model in a production environment

Applications in Real World

Machine learning powers many technologies we use daily:
- Recommendation systems on streaming platforms and e-commerce sites
- Search engines that understand natural language queries
- Voice assistants that recognize speech and respond appropriately
- Medical diagnosis systems that help doctors identify diseases
- Financial fraud detection systems
- Autonomous vehicles that navigate safely

Challenges and Considerations

While powerful, machine learning comes with challenges:
- Data quality and quantity requirements
- Model interpretability and bias concerns
- Computational resource needs
- Continuous monitoring and maintenance

Getting Started

For those interested in learning machine learning:
1. Start with a solid foundation in statistics and programming
2. Practice with real datasets using tools like Python and R
3. Explore popular libraries such as scikit-learn, TensorFlow, and PyTorch
4. Work on projects that interest you
5. Join communities and continue learning from others

Conclusion

Machine learning is transforming industries and creating new possibilities across every sector. By understanding these fundamental concepts, you're taking the first step toward leveraging this powerful technology. Remember that machine learning is both an art and a science, requiring creativity, critical thinking, and continuous learning.

Thank you for watching this introduction to machine learning. In our next videos, we'll dive deeper into specific algorithms and hands-on implementation examples.
  `;
}
