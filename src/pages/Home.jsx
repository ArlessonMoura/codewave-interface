function Home() { 
  
  const techNames = [
    "html5",
    "css3",
    "javascript",
    "react",
    "nodejs",
    "express",
    "postgre",
    "mongodb",
    "electronjs",
    "github",
    "linux"
  ];
  return (
    <>
      {techNames.map((techName) => (
        <div>
          <img src={`../../public/img/${techName}.png`} alt={`Logo ${techName}`} />
        </div>
      ))}   
    </>       
  );
}

export default Home;