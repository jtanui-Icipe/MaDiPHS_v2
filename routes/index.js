var express = require('express');
var router = express.Router();

let { MongoClient , ServerApiVersion  } = require("mongodb");
let date = require('date-and-time');
let bodyParser = require('body-parser');
var urlencodedParser = bodyParser.urlencoded({ extended: false })
const moment = require('moment-timezone');
let cors = require('cors');

router.use(bodyParser.urlencoded({
  limit: '500mb',
  extended: true,
  parameterLimit: 50000
}));

router.use(bodyParser.json());
router.use(cors({
  origin: '*',
  methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
  credentials: true,
}));



const now  =  new Date();
var month = now.getMonth();
var months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const date_value = date.format(now,'YYYY-MM-DD');
var current_month = months[month];
var year = now.getFullYear();

//Global variable
// /mongodb+srv://tanuijoel:Arc10.6GIS@joel.cldf7ey.mongodb.net/?retryWrites=true&writeConcern=majority
//mongodb://localhost:27017/?readPreference=primary&appname=MongoDB%20Compass&directConnection=true&ssl=false
let uri = "mongodb://localhost:27017/?readPreference=primary&appname=MongoDB%20Compass&directConnection=true&ssl=false";
//let client = new MongoClient(uri);
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});
client.connect();
const database = client.db('models_metadata');

/* GET home page. */
router.get('/', async (req, res) => {
  try {
    await client.connect();
    const database = client.db('models_metadata');
    const collection = database.collection('pests');
    const collectionModelsMetaData = database.collection('models_metadata');

    // Query 1: Pest counts
    const pestsData = await collection.find(
        {},
        { projection: { pest_weed: 1, _id: 0 } }
    ).toArray();

    console.log(collectionModelsMetaData);

    const CountPestData = await collectionModelsMetaData.aggregate([
      {
        $group: {
          _id: "$pest_weed", // Group key
          count: { $sum: 1 } // Count documents per group
        }
      }
    ]).toArray();

    // Query 2: Distinct pests
   // const pestNames = await collection.distinct("pest_weed");

    // Query 3: Latest records
  //  const latestRecords = await collection.find({})
    //    .sort({ date: -1 })
    //    .limit(5)
    //    .toArray();

    console.log(CountPestData);

    res.render('index', {
      title: 'Express',
      pests: pestsData,
      CountPestData: CountPestData,
     // latest: latestRecords
    });

  } catch (err) {
    console.error(err);
    res.status(500).send('Database error');
  } finally {
    await client.close();
  }
});

router.get("/search_model_metadata", async (req, res) => {
  try {
    await client.connect();

    const models_metadata_search = database.collection("models_metadata");

    const pestName = req.query.pest;

    const results = await models_metadata_search.find({ pest_weed: pestName }).toArray();

    res.json(results);

  } catch (err) {
    console.error(err);
    res.status(500).send("Error querying database");
  }
});

module.exports = router;
