
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
require('dotenv').config()



const app = express();

app.use(cors())
app.use(express.json())

const schema = new mongoose.Schema({
    title : {
        type : String,
        required : [true, 'title is a required feild'],
        trim : true,
        minlength : [5, 'title must have 5 character']
    },
    auther : {
        type : String,
        required : [true, 'auther is a required feild'],
        trim : true,
    },
    content : {
        type : String,
        required : ['content is a required feild'],
        trim : true
    },
    category : {
        type : String,
        required : ['category is a required feild'],
        trim : true
    }
},
{
    timestamps: true
}

)



const Blog = mongoose.model('Blog', schema);

const PORT = process.env.PORT || 3000

app.post("/api/blog3", async (req, res) => {
  try {
    let reqBody = req.body;
    let blog = await Blog.create(reqBody);
    res.status(201).json({
      message: "blogs is created successffully",
      data: blog,
    });
  } catch (err) {
    if (err.name === "ValidationError") {
      let errMsg = Object.values(err.errors);
      return res.status(400).json({
        message: "Validation Error",
        error: errMsg.map((e) => e.message),
      });
    }

    res.status(500).json({
      message: "Server Error",
    });
  }
});

app.get("/api/blog3", async (req, res) => {
  try {
    let blog = await Blog.find();
    res.status(200).json({
      message: "Blog is fetched successfully",
      data: blog,
      count: blog.length,
    });
  } catch (err) {
    res.status(500).json({
      message: "Server Error",
      error: err.message,
    });
  }
});

app.get("/api/blog3/:id", async (req, res) => {
  try {
    let { id } = req.params;
    let blog = await Blog.findById(id);
    if (!blog) {
      return res.status(404).json({
        message: `blog with id ${id} is not found`,
      });
    }

    res.status(200).json({
      message: `blog is fetched successfully`,
      data: blog,
    });
  } catch (err) {
    if (err.name === "CastError") {
      return res.status(400).json({
        message: `Invalid Id Format`,
      });
    }

    res.status(500).json({
      message: "Server Error",
    });
  }
});

app.patch("/api/blog3/:id", async (req, res) => {
  try {
    let { id } = req.params;
    let { body } = req;
    let blog = await Blog.findByIdAndUpdate(id, body, {
      new: true,
      runValidators: true,
      strict: true,
    });

    if (!blog) {
      return res.status(404).json({
        message: `blog with id ${id} is not found !!!`,
      });
    }

    res.status(200).json({
      message: "Blog is updated successfully !!!",
      data: blog,
    });
  } catch (err) {
    if (err.name === "ValidationError") {
      return res.status(400).json({
        message: "Validation Error",
        errors: Object.values(err.errors).map((e) => e.message),
      });
    }

    if (err.name === "CastError") {
      return res.status(400).json({
        message: "Cast Error",
      });
    }

    res.status(500).json({
      message: "Server Error",
      error: err.message,
    });
  }
});

app.delete("/api/blog3/:id", async (req, res) => {
  try {
    let { id } = req.params;
    let blog = await Blog.findByIdAndDelete(id);

    if (!blog) {
      return res.status(404).json({
        message: `blog is not found !!!`,
      });
    }

    res.status(200).json({
      message: `blog with id ${id} is removed successfully`,
      data: blog,
    });
  } catch (err) {
    if (err.name === "CastError") {
      res.status(400).json({
        message: "Invalid Id Format",
      });
    }

    res.status(500).json({
      message: "Server Error",
    });
  }
});






async function startServer(){
    if(!process.env.MONGODB_URI){
        throw new Error("MongoDB URI is missing !!!");
    }

    await mongoose.connect(process.env.MONGODB_URI)
    console.log(`MONGODB IS CONNECTED SUCCESSFULLY !!!`)

    app.listen(PORT, ()=>{
        console.log(`server is on port ${PORT} !!!`)
    })
}

startServer()