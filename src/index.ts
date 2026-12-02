const PENDING = "pending";
const FULFILLED = "fulfilled";
const REJECTED = "rejected";

export class MyPromise {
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
        let then;
        if (
          (typeof value === "object" || typeof value === "function") &&
          (then = value?.then) &&
          typeof then === "function"
        ) {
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
