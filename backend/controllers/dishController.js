const Dish = require('../models/Dish');
const { cloudinary } = require('../config/cloudinary');
const streamifier = require('streamifier');

// Helper function to upload buffer to Cloudinary
const streamUpload = (req) => {
  return new Promise((resolve, reject) => {
    let stream = cloudinary.uploader.upload_stream(
      { folder: 'crush_coffee_menu' },
      (error, result) => {
        if (result) {
          resolve(result);
        } else {
          reject(error);
        }
      }
    );
    streamifier.createReadStream(req.file.buffer).pipe(stream);
  });
};

// @desc    Get all dishes
// @route   GET /api/dishes
// @access  Public
const getDishes = async (req, res) => {
  try {
    const dishes = await Dish.find({}).populate('category', 'name');
    res.json(dishes);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a dish
// @route   POST /api/dishes
// @access  Private/Admin
const createDish = async (req, res) => {
  const { name, price, description, category, isBestSeller } = req.body;

  try {
    let imageUrl = '';
    let cloudinaryId = '';

    if (req.file) {
      const result = await streamUpload(req);
      imageUrl = result.secure_url;
      cloudinaryId = result.public_id;
    }

    const dish = await Dish.create({
      name,
      price: Number(price),
      description,
      category,
      isBestSeller: isBestSeller === 'true' || isBestSeller === true,
      imageUrl,
      cloudinaryId,
    });

    res.status(201).json(dish);
  } catch (error) {
    res.status(res.statusCode === 200 ? 500 : res.statusCode).json({ message: error.message });
  }
};

// @desc    Update a dish
// @route   PUT /api/dishes/:id
// @access  Private/Admin
const updateDish = async (req, res) => {
  const { name, price, description, category, isBestSeller } = req.body;

  try {
    const dish = await Dish.findById(req.params.id);

    if (dish) {
      dish.name = name || dish.name;
      dish.price = price ? Number(price) : dish.price;
      dish.description = description || dish.description;
      dish.category = category || dish.category;
      dish.isBestSeller = isBestSeller !== undefined ? (isBestSeller === 'true' || isBestSeller === true) : dish.isBestSeller;

      if (req.file) {
        // Destroy old image
        if (dish.cloudinaryId) {
          await cloudinary.uploader.destroy(dish.cloudinaryId);
        }
        // Upload new image
        const result = await streamUpload(req);
        dish.imageUrl = result.secure_url;
        dish.cloudinaryId = result.public_id;
      }

      const updatedDish = await dish.save();
      res.json(updatedDish);
    } else {
      res.status(404);
      throw new Error('Dish not found');
    }
  } catch (error) {
    res.status(res.statusCode === 200 ? 500 : res.statusCode).json({ message: error.message });
  }
};

// @desc    Delete a dish
// @route   DELETE /api/dishes/:id
// @access  Private/Admin
const deleteDish = async (req, res) => {
  try {
    const dish = await Dish.findById(req.params.id);

    if (dish) {
      // Destroy image from Cloudinary
      if (dish.cloudinaryId) {
        await cloudinary.uploader.destroy(dish.cloudinaryId);
      }
      
      await Dish.deleteOne({ _id: dish._id });
      res.json({ message: 'Dish removed' });
    } else {
      res.status(404);
      throw new Error('Dish not found');
    }
  } catch (error) {
    res.status(res.statusCode === 200 ? 500 : res.statusCode).json({ message: error.message });
  }
};

module.exports = {
  getDishes,
  createDish,
  updateDish,
  deleteDish,
};
