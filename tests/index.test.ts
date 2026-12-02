import { expect, test } from "vite-plus/test";
import { MyPromise } from "../src/index.ts";

test("1", () => {
  return new MyPromise((resolve) => {
    resolve(1);
  }).then((res) => {
    expect(res).toBe(1);
  });
});

test("2", () => {
  return new MyPromise((resolve) => {
    setTimeout(() => {
      resolve(2);
    }, 0);
  }).then((res) => {
    expect(res).toBe(2);
  });
});

test("3", () => {
  const p3 = new MyPromise((resolve, reject) => {
    reject(3);
  });
  return p3.then(
    (value) => {
      expect.unreachable();
    },
    (reason) => {
      expect(reason).toBe(3);
    },
  );
});

test("4", () => {
  return new MyPromise((resolve) => {
    resolve(4);
  })
    .then((value) => {
      return `${value} - 1`;
    })
    .then((value) => {
      expect(value).toBe("4 - 1");
    });
});

test("5", () => {
  const p5 = new MyPromise((resolve, reject) => {
    resolve(1);
    resolve(2);
    reject(3);
  });
  return p5.then(
    (value) => {
      expect(value).toBe(1);
    },
    (reason) => {
      expect.unreachable();
    },
  );
});

test("6", () => {
  const p6 = new MyPromise((resolve, reject) => {
    setTimeout(() => resolve(6), 0);
  });
  return Promise.all([
    p6.then((value) => expect(value).toBe(6)),
    p6.then((value) => expect(value).toBe(6)),
    p6.then((value) => expect(value).toBe(6)),
  ]);
});

test("7", () => {
  const p7 = new MyPromise((resolve) => {
    setTimeout(() => resolve(1), 0);
  });
  return p7
    .then((value) => {
      expect(value).toBe(1);
      return value + 1;
    })
    .then((value) => {
      expect(value).toBe(2);
    });
});

test("8", async () => {
  const p8 = new MyPromise((resolve) => {
    // resolve(8)
    setTimeout(() => resolve(8), 0);
  });
  const value = await p8.then();
  expect(value).toBe(8);
});

test("9", () => {
  const p9 = new MyPromise((resolve, reject) => {
    reject(9);
  });
  expect(() => p9.then()).not.toThrow();
});

test("10", () => {
  return new MyPromise((resolve) => {
    resolve(10);
  })
    .then(() => {
      throw new Error("出错了");
    })
    .then(
      (value) => {
        expect.unreachable();
      },
      (err) => {
        expect(err.message).toBe("出错了");
      },
    );
});

test("11", () => {
  const p11 = new MyPromise((resolve) => {
    setTimeout(() => resolve(11), 0);
  });
  return p11
    .then(() => {
      throw new Error("异步出错了");
    })
    .then(
      (value) => expect.unreachable(),
      (err) => expect(err.message).toBe("异步出错了"),
    );
});

test("12", () => {
  const p12 = new MyPromise((resolve, reject) => {
    setTimeout(() => reject(12), 0);
  });

  return Promise.all([
    p12.then(
      (value) => expect.unreachable(),
      (reason) => expect(reason).toBe(12),
    ),
    p12.then(
      (value) => expect.unreachable(),
      (reason) => expect(reason).toBe(12),
    ),
    p12.then(
      (value) => expect.unreachable(),
      (reason) => expect(reason).toBe(12),
    ),
  ]);
});

test("13", () => {
  const p13 = new MyPromise((resolve, reject) => {
    resolve(1);
  });
  return p13
    .then((value) => {
      return new MyPromise((resolve) => {
        // resolve(value + 1)
        setTimeout(() => resolve(value + 1), 0);
      });
    })
    .then((value) => expect(value).toBe(2));
});

test("14", () => {
  const p14 = new MyPromise((resolve) => {
    setTimeout(() => resolve(1), 0);
  });
  return p14
    .then((value) => {
      return new MyPromise((resolve) => {
        setTimeout(() => resolve(value + 1), 0);
      });
    })
    .then((value) => expect(value).toBe(2));
});

test("15", () => {
  const p15 = new MyPromise((_, reject) => reject("出错了"));
  return p15
    .then(null, (reason) => {
      expect(reason).toBe("出错了");
    })
    .then(
      (value) => expect(value).toBeUndefined(),
      (reason) => expect.unreachable(),
    );
});

test("16", () => {
  const p16 = new MyPromise((_, reject) => reject("原始错误"));
  return p16
    .then(null, (reason) => {
      return new MyPromise((resolve) => {
        setTimeout(() => resolve("恢复成功"), 0);
      });
    })
    .then((value) => expect(value).toBe("恢复成功"));
});

test("17", () => {
  const p17 = new MyPromise((_, reject) => {
    setTimeout(() => reject("原始错误"), 0);
  });
  return p17
    .then(null, (reason) => {
      expect(reason).toBe("原始错误");
      return "恢复成功";
    })
    .then(
      (value) => expect(value).toBe("恢复成功"),
      (reason) => expect.unreachable(),
    );
});

test("18", () => {
  const p18 = new MyPromise((_, reject) => {
    setTimeout(() => reject("原始错误"), 0);
  });
  return p18
    .then(null, (reason) => {
      return new MyPromise((_, reject) => {
        setTimeout(() => reject("二次错误"), 0);
      });
    })
    .then(
      (value) => expect.unreachable(),
      (reason) => expect(reason).toBe("二次错误"),
    );
});

test("19", () => {
  const p19 = new MyPromise((resolve) => {
    resolve(
      new MyPromise((resolve) => {
        setTimeout(() => resolve(19), 0);
      }),
    );
  });
  return p19.then((value) => expect(value).toBe(19));
});

test("20", () => {
  const p20 = new MyPromise((resolve) => {
    resolve(
      new MyPromise((_, reject) => {
        setTimeout(() => reject("内部失败"), 0);
      }),
    );
  });
  return p20.then(
    (value) => expect.unreachable(),
    (reason) => expect(reason).toBe("内部失败"),
  );
});

test("21", () => {
  return new MyPromise((resolve) => resolve(21)).then().then((value) => expect(value).toBe(21));
});

test("22", () => {
  return new MyPromise((_, reject) => reject(22)).then().then(
    (value) => expect.unreachable(),
    (reason) => expect(reason).toBe(22),
  );
});

test("23", () => {
  return new MyPromise((resolve) => {
    setTimeout(() => resolve(23), 0);
  })
    .then()
    .then((value) => expect(value).toBe(23));
});

test("24", () => {
  return new MyPromise(() => {
    throw new Error("executor报错");
  }).then(
    (value) => expect.unreachable(),
    (err) => expect(err.message).toBe("executor报错"),
  );
});

test("26", () => {
  let resolveSelf;
  const p26 = new MyPromise((resolve) => {
    resolveSelf = resolve;
  });
  resolveSelf(p26);
  return p26.then(
    (value) => expect.unreachable(),
    (err) => expect(err.message).toBe("Promise循环引用"),
  );
});

test("27", async () => {
  const events = [];

  events.push("A");
  const b = new MyPromise((resolve) => resolve(1)).then(() => events.push("B"));

  events.push("C");
  const d = new MyPromise((resolve) => {
    setTimeout(() => resolve(2), 0);
  }).then(() => events.push("D"));

  events.push("E");

  await Promise.all([b, d]);
  expect(events).toEqual(["A", "C", "E", "B", "D"]);
});

test("28", () => {
  let p28_2;
  const p28_1 = new MyPromise((resolve) => {
    setTimeout(() => resolve(28), 0);
  });
  p28_2 = p28_1.then((value) => p28_2);
  return p28_2.then(
    (value) => expect.unreachable(),
    (err) => expect(err.message).toBe("Promise循环引用"),
  );
});

test("29", async () => {
  const p29 = new MyPromise((resolve) => resolve(1));

  const p29_2 = p29.then(() => p29_3);
  const p29_3 = p29.then(() => 3);

  await Promise.all([
    p29_2.then(
      (value) => expect(value).toBe(3),
      (err) => expect.unreachable(),
    ),
    p29_3.then((value) => expect(value).toBe(3)),
  ]);
});

test("30", () => {
  const p30 = new MyPromise((resolve) => resolve(1));
  let p30_2;
  p30_2 = p30.then(() => p30_2);
  return p30_2.then(
    (value) => expect.unreachable(),
    (err) => expect(err.message).toBe("Promise循环引用"),
  );
});

test("31", () => {
  const p31 = new MyPromise((resolve, reject) => reject("error"));
  let p31_2;
  p31_2 = p31.then(null, () => p31_2);
  return p31_2.then(null, (err) => expect(err.message).toBe("Promise循环引用"));
});

test("32", () => {
  const thenable = {
    then(resolve, reject) {
      resolve(1);
      // reject(2)
    },
  };
  return new MyPromise((resolve) => resolve(thenable)).then(
    (value) => expect(value).toBe(1),
    (reason) => expect.unreachable(),
  );
});

test("33", () => {
  const thenable33 = {
    then(resolve, reject) {
      resolve({
        then(resolve) {
          setTimeout(() => resolve(1), 0);
        },
      });

      reject("不应该生效");
    },
  };
  return new MyPromise((resolve) => resolve(thenable33)).then(
    (value) => expect(value).toBe(1),
    (reason) => expect.unreachable(),
  );
});

test("34", () => {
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
  return new MyPromise((resolve) => resolve(thenable34)).then(
    (value) => expect.unreachable(),
    (reason) => expect(reason).toBe("内部失败"),
  );
});

test("35", () => {
  let count35 = 0;
  const thenable35 = {
    get then() {
      count35++;
      return function (resolve) {
        resolve(1);
      };
    },
  };
  return new MyPromise((resolve) => resolve(thenable35)).then(
    (value) => {
      expect(value).toBe(1);
      expect(count35).toBe(1);
    },
    (reason) => expect.unreachable(),
  );
});

test("36", () => {
  const thenable36 = {
    value: 1,
    then(resolve) {
      resolve(this.value);
    },
  };
  return new MyPromise((resolve) => resolve(thenable36)).then(
    (value) => expect(value).toBe(1),
    (reason) => expect.unreachable(),
  );
});

test("37", () => {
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
      expect.unreachable();
    }
  }, 0);

  return p37.then(
    (value) => expect.unreachable(),
    (reason) => expect(reason.message).toBe("getter出错"),
  );
});

test("38", () => {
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

  return new MyPromise((resolve) => resolve(thenable38)).then(
    (value) => expect(value).toBe(1),
    (reason) => expect.unreachable(),
  );
});

test("39", () => {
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

  return new MyPromise((resolve) => resolve(thenable39)).then(
    (value) => expect.unreachable(),
    (reason) => expect(reason).toBe("内部失败"),
  );
});

test("40", () => {
  return new MyPromise((resolve) => resolve(1)).then(123).then(
    (value) => expect(value).toBe(1),
    (reason) => expect.unreachable(),
  );
});

test("41", async () => {
  const events = [];
  events.push("start");

  const thenable41 = {
    then(resolve) {
      events.push("thenable.then");
      resolve(1);
    },
  };

  const p41 = new MyPromise((resolve) => {
    resolve(thenable41);
    events.push("executor end");
  }).then((value) => {
    events.push(`MyPromise then:${value}`);
  });

  events.push("end");

  await p41;
  expect(events).toEqual(["start", "executor end", "end", "thenable.then", "MyPromise then:1"]);
});

test("42", async () => {
  let resolveOuter;
  let rejectOuter;

  const p = new MyPromise((resolve, reject) => {
    resolveOuter = resolve;
    rejectOuter = reject;
  }).then(
    (value) => expect(value).toBe(1),
    (err) => expect.unreachable(),
  );

  resolveOuter({
    then(resolve) {
      setTimeout(() => resolve(1), 0);
    },
  });
  rejectOuter("外部错误");

  await p;
});

test("43", () => {
  return new MyPromise((resolve) => {
    resolve({
      then(resolve) {
        setTimeout(() => resolve(1), 0);
      },
    });

    throw new Error("executor error");
  }).then(
    (value) => expect(value).toBe(1),
    (reason) => expect.unreachable(),
  );
});

test("基本数据类型是否应该读取then", () => {
  const descriptor = Reflect.getOwnPropertyDescriptor(Number.prototype, "then");
  try {
    Reflect.defineProperty(Number.prototype, "then", {
      configurable: true,
      writable: true,
      value(resolve) {
        resolve(999);
      },
    });

    return new MyPromise((resolve) => resolve(1)).then((value) => {
      expect(value).toBe(1);
    });
  } finally {
    if (descriptor) {
      Reflect.defineProperty(Number.prototype, "then", descriptor);
    } else {
      Reflect.deleteProperty(Number.prototype, "then");
    }
  }
});
