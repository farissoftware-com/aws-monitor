import requireFromDrive from 'require-from-google-drive';
import dotenv from "dotenv"
dotenv.config();

if(process.env.DEV == "TRUE"){
  global.AWS_ACCESS_KEY_ID = process.env.AWS_ACCESS_KEY_ID;
  global.AWS_SECRET_ACCESS_KEY = process.env.AWS_SECRET_ACCESS_KEY;
  global.AWS_REGION = process.env.AWS_REGION;
  
  global.TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
  global.TELEGRAM_CHAT_ID = process.env.TELEGRAM_CHAT_ID;
}
else{
  const Config = await requireFromDrive(process.env.CONFIG_FILE_ID, process.env.GOOGLE_DRIVE_ACCESS_TOKEN);
  const conf = new Config(process.env.XOR_KEY);
  
  global.AWS_ACCESS_KEY_ID = conf.xorData(conf.accessKey);
  global.AWS_SECRET_ACCESS_KEY = conf.xorData(conf.secretKey);
  global.AWS_REGION = conf.xorData(conf.region);
  
  global.TELEGRAM_BOT_TOKEN = conf.xorData(conf.botToken);
  global.TELEGRAM_CHAT_ID = conf.xorData(conf.chatId);
}

const {default: monitorEC2Metrics} = await import("./monitorEC2.js");

const ec2InstanceIds = [process.env.EC2_INSTANCE_IDS]; // Replace with your EC2 instance IDs

async function runMonitoring() {
  for (const instanceId of ec2InstanceIds) {
    await monitorEC2Metrics(instanceId);
  }
}

// Run every 5 minutes
runMonitoring();
setInterval(runMonitoring, 60 * 1000);
