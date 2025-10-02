import { useEffect, useState } from 'react'
import './App.css'
import Data from './Data.json'

function App() {
  const [timeLeft, setTimeLeft] = useState(5);
  const [isActive, setIsActive] = useState(false);
  const [startGame, setStartGame] = useState(false);
  const [score, setScore] = useState(0);
  const [mobs, setMobs] = useState([]); // store multiple mobs
  const [Upgrade,setUpgrade] = useState(false)
  const [upgradetime,setUpgradeTime] = useState(1)
  const [hp,setHp] = useState(5)
  const [clicker,setClicker] = useState(1)
  const [Warriors,setWarriors] = useState(0)
  const [SpeedWarriors,setSpeedWarriors] = useState(0)

  const zoneWidth = 500;
  const zoneHeight = 400;
  const buttonSize = 50;


  // Function to spawn a new mob
  const spawnNewMob = () => {
    const newMob = {
      id: Date.now() + Math.random(), // unique id
      x: Math.floor(Math.random() * (zoneWidth - buttonSize)),
      y: Math.floor(Math.random() * (zoneHeight - buttonSize)),
      hp: hp,
    };

    // Add mob to array
    setMobs((prev) => [...prev, newMob]);
  };

  // Handle clicking on a mob
  const handleClick = (id) => {
    if (!isActive || Upgrade) return;

    
    const targetMob = mobs.find(mob => mob.id === id);
    if (!targetMob) return;

    const newHp = targetMob.hp - clicker;
    
    if (newHp <= 0) {
      setScore(prev => prev + 1);
      setTimeLeft(prev => prev + 1);
      setMobs(prev => prev.filter(mob => mob.id !== id));
    } else {
      setMobs(prev => 
        prev.map(mob => 
          mob.id === id ? { ...mob, hp: newHp } : mob
        )
      );
     
    } 
  };

  useEffect(()=>{
    if(score >= (3 * upgradetime)){
      setUpgrade(true)
      setUpgradeTime(s => s + 1.2)
      console.log(upgradetime)
    }
  },[score,upgradetime])
    

function UpgradeButton(upgrade) {
  setUpgrade(false); // close the upgrade UI

  console.log("Chosen upgrade:", upgrade);

  // Example: apply effects
  if (upgrade.effect.clickDamage) {
    setClicker((c) => c + upgrade.effect.clickDamage);
  }
  if (upgrade.effect.warriors) {
    setWarriors((w) => w + upgrade.effect.warriors);
  }
  if (upgrade.effect.warriors_speed) {
    setSpeedWarriors((s) => s + upgrade.effect.warriors_speed);
  }
}

  // Countdown timer
  useEffect(() => {
    let timer;

    if (isActive && timeLeft > 0 && !Upgrade) {
      timer = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      setIsActive(false);
      if (score < 5) {
        console.log('You lost');
      } else {
        console.log('You win');
      }
    }



    return () => clearInterval(timer);
  }, [isActive, timeLeft, score]);

  // Summon mobs every second
  useEffect(() => {
    let timerSummon;
    if (isActive && timeLeft > 0 && !Upgrade) {
      timerSummon = setInterval(() => {
        spawnNewMob();
      }, (1000 - 50));
    }
    return () => clearInterval(timerSummon);
  }, [isActive, timeLeft]);

  useEffect(()=>{
    let timerIncreaseHp;
    if (isActive && timeLeft > 0 ){
     timerIncreaseHp = setInterval(()=> {
        setHp(h => h + 1)
     },2000)
    }
    return () => clearInterval(timerIncreaseHp)
  },[isActive])

  useEffect(() => {
  if (isActive && timeLeft > 0 && Warriors > 0 && !Upgrade) {
    const interval = setInterval(() => {
      setMobs((prevMobs) => {
        if (prevMobs.length === 0) return prevMobs;

        const target = prevMobs[0];
        const newHp = target.hp - Warriors; // Warriors > 0 here

        if (newHp <= 0) {
          setScore((s) => s + 1);
          setTimeLeft((t) => t + 1);
          return prevMobs.filter((mob) => mob.id !== target.id);
        } else {
          return prevMobs.map((mob, idx) =>
            idx === 0 ? { ...mob, hp: newHp } : mob
          );
        }
      });
    }, 1000 / (1 + SpeedWarriors));

    return () => clearInterval(interval);
  }
}, [Warriors, SpeedWarriors, isActive, timeLeft, Upgrade]);

  // Start game setup
  useEffect(() => {
    if (startGame === true) {
      setTimeLeft(5);
      setIsActive(true);
      setScore(0); // Reset score when game starts
      setMobs([]); // reset mobs
    }
  }, [startGame]);



  return (
    <>
      <h1>Timer {timeLeft}</h1>
      <h1>Score {score}</h1>
      <div
        style={{
          width: `${zoneWidth}px`,
          height: `${zoneHeight}px`,
          border: '2px solid black',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {Upgrade && (
          <div className='Upgrade_Space'>

            {Data.map((data)=>(
            <button className='upgrade_box'
          onClick={()=>UpgradeButton(data)}
          key={data.id}>
            <h2>{data.name}</h2>
            <p>{data.description}</p>

          </button>
            ))}
          
           
          </div>
        )}

        {!startGame ? (
          <button onClick={() => setStartGame(true)}>Start?</button>
        ) : (
          mobs.map((mob) => (
            <button
              key={mob.id}
              onClick={() => handleClick(mob.id)}
              style={{
                position: 'absolute',
                left: `${mob.x}px`,
                top: `${mob.y}px`,
              }}
            >
              {mob.hp}
            </button>
          ))
        )}
      </div>
    </>
  );
}

export default App;