export const mockPatients = [
  {
    id: "1",
    name: "John Doe",
    age: 45,
    gender: "Male",
    date: "2024-06-19",
    status: "positive",
    confidence: 0.89,
    imageUrl: "https://images.unsplash.com/photo-1559757148-5c350d0d3c56",
    anomalies: [
      {
        id: "a1",
        type: "Pneumonia",
        confidence: 0.89,
        boundingBox: { x: 8, y: 10, width:8, height: 10 },
        severity: "high"
      },
      {
        id: "a2",
        type: "atlétasie",
        confidence: 0.80,
        boundingBox: { x: 20, y: 30, width: 9, height: 10 },
        severity: "secondary"
      },
      {
        id: "a3",
        type: "nodule",
        confidence: 0.67,
        boundingBox: { x: 10, y: 10, width: 5, height: 3 },
        severity: "medium"
      }
    ]
  },
  {
    id: "2",
    name: "Jane Smith",
    age: 32,
    gender: "Female",
    date: "2024-06-18",
    status: "negative",
    confidence: 0.95,
    imageUrl: "https://images.unsplash.com/photo-1559757175-0eb30cd8c063",
    anomalies: []
  },
  {
    id: "3",
    name: "strat",
    age: 32,
    gender: "Female",
    date: "2024-06-18",
    status: "positive",
    confidence: 0.95,
    imageUrl: "https://th.bing.com/th/id/OIP.KDiYt6SxxADY8b9UgwOYWgHaGF?rs=1&pid=ImgDetMain&cb=idpwebpc2",
    anomalies: [
         {
        id: "a2",
        type: "atlétasie",
        confidence: 0.80,
        boundingBox: { x: 20, y: 30, width: 9, height: 10 },
        severity: "medium"
      },
      {
        id: "a3",
        type: "nodule",
        confidence: 0.67,
        boundingBox: { x: 10, y: 10, width: 5, height: 3 },
        severity: "low"
      }
    ]
  }
];
