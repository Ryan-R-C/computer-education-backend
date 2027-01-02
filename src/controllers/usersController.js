import users from "../models/User.js";

class UserController {
  static listUsers = async (req, res) => {
    try {
      const result = await users.find(req.query);
      res.status(200).json(result);
    } catch (err) {
      res.status(500).send({message: err.message});
    }
  }

  static listUserById = async (req, res) => {
    try {
      const result = await users.findById(req.params.id);
      res.status(200).send(result);
    } catch (err) {
      res.status(400).send({message: `${err.message} - Id not not localized.`});
    }
  }

  static createUser = async (req, res) => {
    const user = new users(req.body);

    try {
      await user.save();
      res.status(201).send(user.toJSON());
    } catch (err) {
      res.status(500).send({message: `${err.message} - faild to create user.`});
    }
  }

  static updateUser = async (req, res) => {
    try {
      await users.findByIdAndUpdate(req.params.id, {$set: req.body});
      res.status(200).send({message: 'User updated successfully'});
    } catch (err) {
      res.status(500).send({message: err.message});
    }
  }

  static deleteUser = async (req, res) => {
    try {
      await users.findByIdAndDelete(req.params.id);
      res.status(200).send({message: 'User deleted successfully'});
    } catch (err) {
      res.status(500).send({message: err.message});
    }
  }
}

export default UserController
