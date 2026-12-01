const PENDING = "pending";
const FULFILLED = "fulfilled";
const REJECTED = "rejected";

class MyPromise {
  value;
  reason;
  status = PENDING;
  resolveCallbacks = [];
  rejectCallbacks = [];

  constructor(executor) {
    const resolve = (value) => {
      if (this.status !== PENDING) return;

      if (value === this) {
        return reject(new TypeError("Promise循环引用"));
      }

      let called = false;
      try {
        let then = value?.then;
        if (typeof then === "function") {
          then = then.bind(value);

          queueMicrotask(() => {
            try {
              then(
                (value) => {
                  if (called) return;
                  called = true;
                  resolve(value);
                },
                (reason) => {
                  if (called) return;
                  called = true;
                  reject(reason);
                },
              );
            } catch (err) {
              if (called) return;
              reject(err);
            }
          });
        } else {
          this.value = value;
          this.status = FULFILLED;
          this.resolveCallbacks.forEach((cb) => cb(value));
        }
      } catch (err) {
        if (called) return;
        reject(err);
      }
    };

    const reject = (reason) => {
      if (this.status !== PENDING) return;

      this.reason = reason;
      this.status = REJECTED;
      this.rejectCallbacks.forEach((cb) => cb(reason));
    };

    let alreadyResolved = false;

    const resolveOnce = (value) => {
      if (alreadyResolved) return;
      alreadyResolved = true;

      resolve(value);
    };

    const rejectOnce = (reason) => {
      if (alreadyResolved) return;
      alreadyResolved = true;

      reject(reason);
    };

    try {
      executor(resolveOnce, rejectOnce);
    } catch (err) {
      rejectOnce(err);
    }
  }

  then(resolveCallback, rejectCallback) {
    let nextPromise;
    const getNextPromise = () => nextPromise;

    nextPromise = new MyPromise((resolve, reject) => {
      if (this.status === FULFILLED) {
        this.handleResolveCallback({
          resolveCallback,
          value: this.value,
          resolve,
          reject,
          getNextPromise,
        });
      } else if (this.status === REJECTED) {
        this.handleRejectCallback({
          rejectCallback,
          reason: this.reason,
          resolve,
          reject,
          getNextPromise,
        });
      } else {
        this.resolveCallbacks.push((value) => {
          this.handleResolveCallback({
            resolveCallback,
            value,
            resolve,
            reject,
            getNextPromise,
          });
        });

        this.rejectCallbacks.push((reason) => {
          this.handleRejectCallback({
            rejectCallback,
            reason,
            resolve,
            reject,
            getNextPromise,
          });
        });
      }
    });

    return nextPromise;
  }

  handleResolveCallback({ resolveCallback, value, resolve, reject, getNextPromise }) {
    queueMicrotask(() => {
      resolveCallback = typeof resolveCallback === "function" ? resolveCallback : (value) => value;

      try {
        const res = resolveCallback(value);
        if (res === getNextPromise()) {
          return reject(new TypeError("Promise循环引用"));
        }

        resolve(res);
      } catch (err) {
        reject(err);
      }
    });
  }

  handleRejectCallback({ rejectCallback, reason, resolve, reject, getNextPromise }) {
    queueMicrotask(() => {
      rejectCallback =
        typeof rejectCallback === "function"
          ? rejectCallback
          : (reason) => {
              throw reason;
            };

      try {
        const res = rejectCallback(reason);
        if (res === getNextPromise()) {
          return reject(new TypeError("Promise循环引用"));
        }

        resolve(res);
      } catch (err) {
        reject(err);
      }
    });
  }
}

const main = () => {
  new MyPromise((resolve) => {
    resolve(1);
  }).then((res) => {
    console.log(res);
  });

  new MyPromise((resolve) => {
    setTimeout(() => {
      resolve(2);
    }, 1000);
  }).then((res) => {
    console.log(res);
  });

  const p3 = new MyPromise((resolve, reject) => {
    reject(3);
  });
  p3.then(
    (value) => {
      console.log(`成功：${value}`);
    },
    (reason) => {
      console.log(`失败：${reason}`);
    },
  );

  new MyPromise((resolve) => {
    resolve(4);
  })
    .then((value) => {
      return `${value} - 1`;
    })
    .then((value) => {
      console.log(value);
    });

  const p5 = new MyPromise((resolve, reject) => {
    resolve(1);
    resolve(2);
    reject(3);
  });
  p5.then(
    (value) => {
      console.log(`5 - ${value}`);
    },
    (reason) => {
      console.log(`5 - ${reason}`);
    },
  );

  const p6 = new MyPromise((resolve, reject) => {
    setTimeout(() => resolve(6), 1000);
  });
  p6.then((value) => console.log(value));
  p6.then((value) => console.log(value));
  p6.then((value) => console.log(value));

  const p7 = new MyPromise((resolve) => {
    setTimeout(() => resolve(1), 1000);
  });
  p7.then((value) => {
    console.log(`7 - ${value}`);
    return value + 1;
  }).then((value) => {
    console.log(`7 - ${value}`);
  });

  new MyPromise((resolve) => {
    // resolve(8)
    setTimeout(() => resolve(8), 1000);
  }).then();

  new MyPromise((resolve, reject) => {
    reject(9);
  }).then();

  new MyPromise((resolve) => {
    resolve(10);
  })
    .then(() => {
      throw new Error("出错了");
    })
    .then(
      (value) => {
        console.log(`10 - 成功`);
      },
      (err) => {
        console.log(`10 - 失败：${err.message}`);
      },
    );

  const p11 = new MyPromise((resolve) => {
    setTimeout(() => resolve(11), 1000);
  });
  p11
    .then(() => {
      throw new Error("异步出错了");
    })
    .then(
      (value) => console.log(`11 - 成功`),
      (err) => console.log(`11 - 失败：${err.message}`),
    );

  const p12 = new MyPromise((resolve, reject) => {
    setTimeout(() => reject(12), 1000);
  });
  p12.then(
    (value) => console.log(`12 - 1成功`),
    (reason) => console.log(`12 - 1失败`),
  );
  p12.then(
    (value) => console.log(`12 - 2成功`),
    (reason) => console.log(`12 - 2失败`),
  );
  p12.then(
    (value) => console.log(`12 - 3成功`),
    (reason) => console.log(`12 - 3失败`),
  );

  const p13 = new MyPromise((resolve, reject) => {
    resolve(1);
  });
  p13
    .then((value) => {
      return new MyPromise((resolve) => {
        // resolve(value + 1)
        setTimeout(() => resolve(value + 1), 1000);
      });
    })
    .then((value) => console.log(`13 - ${value}`));

  const p14 = new MyPromise((resolve) => {
    setTimeout(() => resolve(1), 1000);
  });
  p14
    .then((value) => {
      return new MyPromise((resolve) => {
        setTimeout(() => resolve(value + 1), 1000);
      });
    })
    .then((value) => console.log(`14 - ${value}`));

  const p15 = new MyPromise((_, reject) => reject("出错了"));
  p15
    .then(null, (reason) => console.log(`15 - 1：${reason}`))
    .then(
      (value) => console.log(`15 - 2成功：${value}`),
      (reason) => console.log(`15 - 2失败：${reason}`),
    );

  const p16 = new MyPromise((_, reject) => reject("原始错误"));
  p16
    .then(null, (reason) => {
      return new MyPromise((resolve) => {
        setTimeout(() => resolve("恢复成功"), 1000);
      });
    })
    .then((value) => console.log(`16 - ${value}`));

  const p17 = new MyPromise((_, reject) => {
    setTimeout(() => reject("原始错误"), 1000);
  });
  p17
    .then(null, (reason) => {
      console.log(`17 - 1：${reason}`);
      return "恢复成功";
    })
    .then(
      (value) => console.log(`17 - 2成功：${value}`),
      (reason) => console.log(`17 - 2失败：${reason}`),
    );

  const p18 = new MyPromise((_, reject) => {
    setTimeout(() => reject("原始错误"), 1000);
  });
  p18
    .then(null, (reason) => {
      return new MyPromise((_, reject) => {
        setTimeout(() => reject("二次错误"), 1000);
      });
    })
    .then(
      (value) => console.log(`18 - 成功：${value}`),
      (reason) => console.log(`18 - 失败：${reason}`),
    );

  const p19 = new MyPromise((resolve) => {
    resolve(
      new MyPromise((resolve) => {
        setTimeout(() => resolve(19), 1000);
      }),
    );
  });
  p19.then((value) => console.log(value));

  const p20 = new MyPromise((resolve) => {
    resolve(
      new MyPromise((_, reject) => {
        setTimeout(() => reject("内部失败"), 1000);
      }),
    );
  });
  p20.then(
    (value) => console.log(`20 - 成功：${value}`),
    (reason) => console.log(`20 - 失败：${reason}`),
  );

  new MyPromise((resolve) => resolve(21)).then().then((value) => console.log(value));

  new MyPromise((_, reject) => reject(22)).then().then(
    (value) => console.log(`${value} - 成功`),
    (reason) => console.log(`${reason} - 失败`),
  );

  new MyPromise((resolve) => {
    setTimeout(() => resolve(23), 1000);
  })
    .then()
    .then((value) => console.log(value));

  new MyPromise(() => {
    throw new Error("executor报错");
  }).then(
    (value) => console.log(`25成功：${value}`),
    (err) => console.log(`25失败：${err.message}`),
  );

  let resolveSelf;
  const p26 = new MyPromise((resolve) => {
    resolveSelf = resolve;
  });
  resolveSelf(p26);
  p26.then(
    (value) => console.log(`26 成功：${value}`),
    (err) => console.log(`26 失败：${err.message}`),
  );

  // 用例27
  console.log("27 A");
  new MyPromise((resolve) => resolve(1)).then(() => console.log("27 B"));

  console.log("27 C");
  new MyPromise((resolve) => {
    setTimeout(() => resolve(2), 1000);
  }).then(() => console.log("27 D"));

  console.log("27 E");
  // 用例27 end

  let p28_2;
  const p28_1 = new MyPromise((resolve) => {
    setTimeout(() => resolve(28), 0);
  });
  p28_2 = p28_1.then((value) => p28_2);
  p28_2.then(
    (value) => console.log(`28 成功：${value}`),
    (err) => console.log(`28 失败：${err.message}`),
  );

  // 29
  const p29 = new MyPromise((resolve) => resolve(1));

  const p29_2 = p29.then(() => p29_3);
  const p29_3 = p29.then(() => 3);

  p29_2.then(
    (value) => console.log(`29 成功：${value}`),
    (err) => console.log(`29 失败：${err.message}`),
  );

  p29_3.then((value) => console.log(`29 p29_3：${value}`));
  // 29 end

  // 30
  const p30 = new MyPromise((resolve) => resolve(1));
  let p30_2;
  p30_2 = p30.then(() => p30_2);
  p30_2.then(
    (value) => console.log(`30 成功：${value}`),
    (err) => console.log(`30 失败：${err.message}`),
  );
  // 30 end

  const p31 = new MyPromise((resolve, reject) => reject("error"));
  let p31_2;
  p31_2 = p31.then(null, () => p31_2);
  p31_2.then(null, (err) => console.log(`31 失败：${err.message}`));

  const thenable = {
    then(resolve, reject) {
      resolve(1);
      // reject(2)
    },
  };
  new MyPromise((resolve) => resolve(thenable)).then(
    (value) => console.log(`32 成功：${value}`),
    (reason) => console.log(`32 失败：${reason}`),
  );

  const thenable33 = {
    then(resolve, reject) {
      resolve({
        then(resolve) {
          setTimeout(() => resolve(1), 100);
        },
      });

      reject("不应该生效");
    },
  };
  new MyPromise((resolve) => resolve(thenable33)).then(
    (value) => console.log(`33 成功：${value}`),
    (reason) => console.log(`33 失败：${reason}`),
  );

  const thenable34 = {
    then(resolve, reject) {
      resolve({
        then(resolve, reject) {
          reject("内部失败");
        },
      });

      reject("外部失败");
    },
  };
  new MyPromise((resolve) => resolve(thenable34)).then(
    (value) => console.log(`34 成功：${value}`),
    (reason) => console.log(`34 失败：${reason}`),
  );

  let count35 = 0;
  const thenable35 = {
    get then() {
      count35++;
      return function (resolve) {
        resolve(1);
      };
    },
  };
  new MyPromise((resolve) => resolve(thenable35)).then(
    (value) => console.log(`35 成功：${value}，then getter调用次数：${count35}`),
    (reason) => console.log(`35 失败：${reason}`),
  );

  const thenable36 = {
    value: 1,
    then(resolve) {
      resolve(this.value);
    },
  };
  new MyPromise((resolve) => resolve(thenable36)).then(
    (value) => console.log(`36 成功：${value}`),
    (reason) => console.log(`36 失败：${reason}`),
  );

  // 用例37
  let resolve37;
  const p37 = new MyPromise((resolve) => {
    resolve37 = resolve;
  });

  const thenable37 = {
    get then() {
      throw new Error("getter出错");
    },
  };

  setTimeout(() => {
    try {
      resolve37(thenable37);
    } catch (err) {
      console.log(`37 同步抛出：${err.message}`);
    }
  }, 0);

  p37.then(
    (value) => console.log(`37 成功：${value}`),
    (reason) => console.log(`37 失败：${reason}`),
  );
  // 用例37 end

  const thenable38 = {
    then(resolve, reject) {
      resolve({
        then(resolve, reject) {
          setTimeout(() => resolve(1), 0);
        },
      });

      throw new Error("外层抛错");
    },
  };

  new MyPromise((resolve) => resolve(thenable38)).then(
    (value) => console.log(`38 成功：${value}`),
    (reason) => console.log(`38 失败：${reason.message}`),
  );

  const thenable39 = {
    then(resolve, reject) {
      resolve({
        then(resolve, reject) {
          setTimeout(() => reject("内部失败"), 0);
        },
      });

      throw new Error("外层抛错");
    },
  };

  new MyPromise((resolve) => resolve(thenable39)).then(
    (value) => console.log(`39 成功：${value}`),
    (reason) => console.log(`39 失败：${reason}`),
  );

  new MyPromise((resolve) => resolve(1)).then(123).then(
    (value) => console.log(`40 值：${value}`),
    (reason) => console.log(`40 错误：${reason.message}`),
  );

  // 用例41
  console.log("41 start");

  const thenable41 = {
    then(resolve) {
      console.log("41 thenable.then");
      resolve(1);
    },
  };

  new MyPromise((resolve) => {
    resolve(thenable41);
    console.log("41 executor end");
  }).then((value) => {
    console.log(`41 MyPromise then:${value}`);
  });

  console.log("41 end");
  // 用例41 end

  // 用例42
  let resolveOuter;
  let rejectOuter;

  const p = new MyPromise((resolve, reject) => {
    resolveOuter = resolve;
    rejectOuter = reject;
  }).then(
    (value) => console.log(`42 ${value}`),
    (err) => console.log(`42 ${err}`),
  );

  resolveOuter({
    then(resolve) {
      setTimeout(() => resolve(1), 1000);
    },
  });
  rejectOuter("外部错误");
  // 用例42 end

  // 用例43
  new MyPromise((resolve) => {
    resolve({
      then(resolve) {
        setTimeout(() => resolve(1), 1000);
      },
    });

    throw new Error("executor error");
  }).then(
    (value) => console.log(`43 ${value}`),
    (reason) => console.log(`43 ${reason}`),
  );
  // 用例43 end
};

main();
